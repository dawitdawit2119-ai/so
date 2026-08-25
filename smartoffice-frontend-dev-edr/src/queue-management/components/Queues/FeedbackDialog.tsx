import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/shared/common/ui/dialog";
import { Button } from "@/shared/common/ui/button";
import { Label } from "@/shared/common/ui/label";
import StarRating from "@/shared/common/ui/star-rating";
import { useTranslation } from "react-i18next";
import { FeedbackDto } from "@/queue-management/services/api/queueService";
import { Heart, Star } from "lucide-react";

interface FeedbackDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: FeedbackDto) => void;
  executionId: string;
  isSubmitting?: boolean;
}

export const FeedbackDialog = ({
  open,
  onClose,
  onSubmit,
  executionId,
  isSubmitting = false,
}: FeedbackDialogProps) => {
  const { t, i18n } = useTranslation();
  const [rating, setRating] = useState<number>(0);

  // Star rating labels in both languages
  const ratingLabelsEn = ["Very Poor", "Poor", "Normal", "Good", "Excellent"];
  const ratingLabelsAm = ["በጣም መጥፎ", "መጥፎ", "መካከለኛ", "ጥሩ", "በጣም ጥሩ"];

  // Get current language
  const currentLanguage = i18n.language || "am";
  const isAmharic = currentLanguage === "am";
  const currentLabels = isAmharic ? ratingLabelsAm : ratingLabelsEn;

  // Reset form when dialog opens/closes
  useEffect(() => {
    if (open) {
      setRating(0);
    }
  }, [open]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
    }

    // Prevent submission if no rating is selected
    if (rating === 0) {
      return;
    }

    // Convert 5-star rating to 10-point scale for backend compatibility
    const grade = rating * 2;

    // Use the rating label as the comment
    const comment = currentLabels[rating - 1] || "";

    onSubmit({
      executionId,
      name: {
        am: "",
        en: "",
      },
      comment,
      grade,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden mx-auto fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        {/* Header with gradient background */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-8 text-center">
          <div className="flex justify-center mb-4">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <Heart className="w-10 h-10 text-white" />
            </div>
          </div>
          <DialogTitle className="text-2xl font-bold text-white mb-3">
            {t("queueManagement.submitFeedback", "Submit Feedback")}
          </DialogTitle>
          <p className="text-blue-100 text-base">
            {t(
              "queueManagement.rateYourExperience",
              "Rate your experience with our service"
            )}
          </p>
        </div>

        {/* Content */}
        <div className="p-8">
          <div className="space-y-8">
            {/* Rating Section */}
            <div className="text-center space-y-6">
              <Label className="text-xl font-semibold text-gray-800 block">
                {t(
                  "queueManagement.howWasYourExperience",
                  "How was your experience?"
                )}
              </Label>

              <div className="py-6 flex justify-center">
                <div className="flex flex-col items-center">
                  <StarRating
                    value={rating}
                    onChange={setRating}
                    maxRating={5}
                    size="lg"
                    showLabels={true}
                    labels={currentLabels}
                    language={currentLanguage as "am" | "en"}
                    className="flex flex-col items-center"
                  />
                </div>
              </div>

              {/* Selected rating feedback */}
              {rating > 0 && (
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-200">
                  <div className="flex items-center justify-center space-x-3 mb-2">
                    <Star className="w-6 h-6 text-yellow-500 fill-current" />
                    <span className="text-xl font-bold text-gray-800">
                      {currentLabels[rating - 1]}
                    </span>
                  </div>
                  <p className="text-base text-gray-600">
                    {t(
                      "queueManagement.thankYouForRating",
                      "Thank you for your rating!"
                    )}
                  </p>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-4 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isSubmitting}
                className="flex-1 h-12 text-base border-2 hover:bg-gray-50"
              >
                {t("common.cancel", "Cancel")}
              </Button>
              <Button
                onClick={() => handleSubmit()}
                disabled={isSubmitting || rating === 0}
                className="flex-1 h-12 text-base bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>{t("common.submitting", "Submitting...")}</span>
                  </div>
                ) : (
                  t("common.submit", "Submit")
                )}
              </Button>
            </div>

            {/* Help text */}
            {rating === 0 && (
              <div className="text-center">
                <p className="text-base text-gray-500 bg-gray-50 rounded-lg p-4">
                  {t(
                    "queueManagement.pleaseSelectRating",
                    "Please select a rating to continue"
                  )}
                </p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
