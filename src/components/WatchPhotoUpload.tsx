import { useRef, useState } from "react";
import { Camera, Upload, Loader2, Check, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  IDENTIFICATION_ASPECTS,
  confirmedDetails,
  type IdentificationAspect,
  type IdentificationResult,
  type RejectedIdentification,
  type WatchInfo,
} from "@/lib/watchIdentification";

interface WatchPhotoUploadProps {
  onIdentified: (info: WatchInfo) => void;
  onPhotoUploaded?: (base64: string) => void;
  onContinueToForm?: () => void;
  /** Every suggestion the collector rejected for this photo, with what it got right. */
  onRejectedChange?: (rejected: RejectedIdentification[]) => void;
}

type Step = "result" | "feedback" | "options";

const watchTitle = (info: WatchInfo) =>
  [info.brand, info.model].filter(Boolean).join(" ");

const detailChips = (info: WatchInfo) =>
  [
    info.reference && `Ref. ${info.reference}`,
    info.dial_color && `${info.dial_color} dial`,
    info.case_material,
    info.bezel_type,
    info.strap_type,
    info.case_size,
  ].filter(Boolean) as string[];

const confidenceVariant = (confidence: string) =>
  confidence === "high" ? "default" : confidence === "medium" ? "secondary" : "outline";

export const WatchPhotoUpload = ({
  onIdentified,
  onPhotoUploaded,
  onContinueToForm,
  onRejectedChange,
}: WatchPhotoUploadProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [current, setCurrent] = useState<WatchInfo | null>(null);
  const [step, setStep] = useState<Step>("result");
  const [rejected, setRejected] = useState<RejectedIdentification[]>([]);
  const [correctAspects, setCorrectAspects] = useState<IdentificationAspect[]>([]);
  const [hint, setHint] = useState("");
  const [options, setOptions] = useState<WatchInfo[]>([]);

  const updateRejected = (next: RejectedIdentification[]) => {
    setRejected(next);
    onRejectedChange?.(next);
  };

  const reset = () => {
    setPreview(null);
    setCurrent(null);
    setStep("result");
    setCorrectAspects([]);
    setHint("");
    setOptions([]);
    updateRejected([]);
  };

  const showError = (error: any, fallback: string) => {
    const message: string = error?.message ?? "";
    if (message.includes("Rate limit")) {
      toast.error("Rate limit exceeded. Please try again later.");
    } else if (message.includes("quota")) {
      toast.error("AI usage quota exceeded. Please add credits.");
    } else {
      toast.error(fallback);
    }
  };

  const identify = async (body: Record<string, unknown>): Promise<IdentificationResult> => {
    const { data, error } = await supabase.functions.invoke("identify-watch-from-photo", { body });
    if (error) {
      // Surface the function's own message when it sent one.
      const detail = await (error as any)?.context?.json?.().catch(() => null);
      throw new Error(detail?.error ?? error.message);
    }
    if (data?.error) throw new Error(data.error);
    return data as IdentificationResult;
  };

  const processImage = (file: File) => {
    setIsProcessing(true);
    setCurrent(null);
    setStep("result");
    setCorrectAspects([]);
    setHint("");
    setOptions([]);
    updateRejected([]);

    const reader = new FileReader();
    reader.onload = async () => {
      const base64Image = reader.result as string;
      setPreview(base64Image);
      // Pass the photo to parent for AI image generation
      onPhotoUploaded?.(base64Image);

      try {
        const { alternatives: _alternatives, ...best } = await identify({ image: base64Image });
        setCurrent(best);
        onIdentified(best);
      } catch (error: any) {
        console.error("Error identifying watch:", error);
        showError(error, "Failed to identify watch from photo");
        setPreview(null);
      } finally {
        setIsProcessing(false);
      }
    };
    reader.onerror = () => {
      toast.error("Failed to read image file");
      setIsProcessing(false);
    };
    reader.readAsDataURL(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Image must be less than 10MB");
      return;
    }
    processImage(file);
  };

  const toggleAspect = (aspect: IdentificationAspect) => {
    setCorrectAspects((prev) =>
      prev.includes(aspect) ? prev.filter((a) => a !== aspect) : [...prev, aspect],
    );
  };

  /** Rejects the given suggestions and asks for different ones. */
  const findOtherOptions = async (toReject: WatchInfo[]) => {
    if (!preview || !current) return;
    const nextRejected = [
      ...rejected,
      ...toReject.map((suggested) => ({ suggested, correctAspects, hint: hint.trim() })),
    ];
    updateRejected(nextRejected);
    setIsProcessing(true);
    try {
      const result = await identify({
        image: preview,
        rejected: nextRejected.map(({ suggested }) => ({
          brand: suggested.brand.slice(0, 100),
          model: suggested.model.slice(0, 200),
          reference: suggested.reference?.slice(0, 60) || undefined,
        })),
        confirmed: confirmedDetails(current, correctAspects),
        hint: hint.trim() || undefined,
      });
      const { alternatives = [], ...best } = result;
      setOptions([best, ...alternatives]);
      setStep("options");
    } catch (error: any) {
      console.error("Error finding other options:", error);
      showError(error, error?.message || "Couldn't find other options. Try adding the model name.");
    } finally {
      setIsProcessing(false);
    }
  };

  const chooseOption = (option: WatchInfo) => {
    setCurrent(option);
    setOptions([]);
    setStep("result");
    onIdentified(option);
    toast.success("Got it — details updated", { description: watchTitle(option) });
  };

  const availableAspects = current
    ? IDENTIFICATION_ASPECTS.filter(({ key }) => {
        const value = current[key];
        return typeof value === "string" && value.trim();
      })
    : [];

  return (
    <Card className="border-2 border-dashed">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Camera className="w-5 h-5" />
          Identify Watch from Photo
        </CardTitle>
        <CardDescription>
          Upload a photo of your watch to automatically identify brand, model, and specifications
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {preview && (
          <div className="space-y-3">
            <div className="rounded-lg overflow-hidden border">
              <img
                src={preview}
                alt="Watch photo preview"
                className={cn("w-full object-contain bg-muted", step === "result" ? "h-64" : "h-32")}
              />
            </div>

            {isProcessing && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
                <Loader2 className="w-4 h-4 animate-spin" />
                {current ? "Looking for other options..." : "Analyzing..."}
              </div>
            )}

            {current && step === "result" && !isProcessing && (
              <div className="rounded-lg border border-primary/50 bg-primary/5 p-4 space-y-3">
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Is this your watch?</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="text-base">{watchTitle(current)}</strong>
                    <Badge variant={confidenceVariant(current.confidence)}>
                      {current.confidence} confidence
                    </Badge>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {detailChips(current).map((chip) => (
                    <Badge key={chip} variant="outline" className="font-normal">
                      {chip}
                    </Badge>
                  ))}
                </div>
                {current.notes && <p className="text-sm text-muted-foreground">{current.notes}</p>}
                <div className="flex flex-wrap gap-2 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-11 flex-1"
                    onClick={() => {
                      setCorrectAspects([]);
                      setStep("feedback");
                    }}
                  >
                    Not my watch
                  </Button>
                  <Button type="button" className="min-h-11 flex-1" onClick={() => onContinueToForm?.()}>
                    Yes, continue
                  </Button>
                </div>
                <Button type="button" variant="ghost" size="sm" className="w-full" onClick={reset}>
                  Use a different photo
                </Button>
              </div>
            )}

            {current && step === "feedback" && !isProcessing && (
              <div className="rounded-lg border p-4 space-y-4">
                <div className="space-y-1">
                  <p className="font-medium">What did we get right?</p>
                  <p className="text-sm text-muted-foreground">
                    Tap everything that matches your watch. We'll keep those and look again — and remember it for
                    next time.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Details we got right">
                  {availableAspects.map(({ key, label }) => {
                    const selected = correctAspects.includes(key);
                    return (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleAspect(key)}
                        className={cn(
                          "min-h-11 rounded-full border px-4 py-2 text-left text-sm transition-colors",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          selected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-background hover:bg-muted",
                        )}
                      >
                        <span className="flex items-center gap-1.5">
                          {selected && <Check className="h-4 w-4 shrink-0" />}
                          <span>
                            <span className="font-medium">{label}</span>
                            <span className={cn("ml-1", selected ? "opacity-90" : "text-muted-foreground")}>
                              · {current[key]}
                            </span>
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="identification-hint">Know the model or reference? (optional)</Label>
                  <Input
                    id="identification-hint"
                    value={hint}
                    onChange={(e) => setHint(e.target.value)}
                    maxLength={200}
                    placeholder="e.g., Spirit Zulu Time 1925 or L3.803.5.53.6"
                    className="bg-background border-border"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="outline" className="min-h-11 flex-1" onClick={() => setStep("result")}>
                    Back
                  </Button>
                  <Button type="button" className="min-h-11 flex-1" onClick={() => findOtherOptions([current])}>
                    Show other options
                  </Button>
                </div>
              </div>
            )}

            {current && step === "options" && !isProcessing && (
              <div className="rounded-lg border p-4 space-y-3">
                <p className="font-medium">Which one is your watch?</p>
                <div className="space-y-2">
                  {options.map((option, index) => (
                    <button
                      key={`${option.brand}-${option.model}-${option.reference ?? index}`}
                      type="button"
                      onClick={() => chooseOption(option)}
                      className="w-full min-h-11 rounded-lg border border-border bg-background p-3 text-left transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="flex items-start justify-between gap-2">
                        <span className="space-y-1.5">
                          <span className="block font-medium">{watchTitle(option)}</span>
                          <span className="flex flex-wrap gap-1.5">
                            {detailChips(option).map((chip) => (
                              <Badge key={chip} variant="outline" className="font-normal">
                                {chip}
                              </Badge>
                            ))}
                          </span>
                          {option.notes && (
                            <span className="block text-sm text-muted-foreground">{option.notes}</span>
                          )}
                        </span>
                        <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" />
                      </span>
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-11 flex-1"
                    onClick={() => findOtherOptions(options)}
                  >
                    None of these
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-11 flex-1"
                    onClick={() => {
                      // Whatever was shown was wrong: remember that, then let them type it in.
                      updateRejected([
                        ...rejected,
                        ...options.map((suggested) => ({ suggested, correctAspects, hint: hint.trim() })),
                      ]);
                      onContinueToForm?.();
                    }}
                  >
                    Enter it myself
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {!preview && (
          <>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                className="flex-1 min-h-11"
                disabled={isProcessing}
                onClick={() => fileInputRef.current?.click()}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Photo
                  </>
                )}
              </Button>
              <input
                ref={fileInputRef}
                id="watch-photo-input"
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handleFileSelect}
                disabled={isProcessing}
              />
            </div>

            <div className="text-xs text-muted-foreground space-y-1">
              <p>📸 Tips for best results:</p>
              <ul className="list-disc list-inside space-y-0.5 ml-2">
                <li>Ensure good lighting</li>
                <li>Capture the full watch face clearly</li>
                <li>Include the dial, hands, and any visible text</li>
                <li>Avoid reflections and glare</li>
              </ul>
              <p className="mt-2">Supported: JPG, PNG, WEBP (max 10MB)</p>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};
