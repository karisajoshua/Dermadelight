export const productDetails: Record<string, readonly [summary: string, routine: string]> = {
  "gentle-facial-cleanser": [
    "A face wash for the first step of your daily skincare routine.",
    "Cleansing"
  ],
  "hydrating-facial-toner": [
    "A facial toner to use between cleansing and the rest of your skincare routine.",
    "After cleansing"
  ],
  "vitamin-c-serum": [
    "A facial serum for a routine focused on the appearance of dull-looking skin.",
    "Serum step"
  ],
  "hyaluronic-acid-serum": [
    "A facial serum for a hydration-focused skincare routine.",
    "Serum step"
  ],
  "niacinamide-serum": [
    "A facial serum for a routine focused on the look of uneven skin tone.",
    "Serum step"
  ],
  "retinol-night-serum": [
    "A night serum. A night-time option for a skincare routine.",
    "Night skincare"
  ],
  "daily-facial-moisturiser": [
    "A facial moisturiser for everyday skin care.",
    "Moisturising"
  ],
  "nourishing-night-cream": [
    "A face cream for the moisturising step of an evening routine.",
    "Night skincare"
  ],
  "facial-exfoliating-scrub": [
    "A face scrub for an exfoliation step.",
    "Exfoliation"
  ],
  "sunscreen-spf50": [
    "A facial sunscreen for the sun-protection step of a daytime routine.",
    "Sun protection"
  ],
  "purifying-clay-mask": [
    "A clay face mask for a dedicated mask step.",
    "Face mask"
  ],
  "hydrating-eye-cream": [
    "An eye-area cream for a targeted step in your skincare routine.",
    "Eye-area care"
  ],
  "micellar-cleansing-water": [
    "A micellar water for removing makeup and cleansing the face.",
    "Cleansing"
  ],
  "nourishing-facial-oil": [
    "A face oil for the oil step of a skincare routine.",
    "Facial oil"
  ],
  "moisturising-lip-balm": [
    "A lip balm for everyday lip care.",
    "Lip care"
  ],
  "kids-lotion": [
    "A body lotion for a child’s body-care routine.",
    "Kids’ body care"
  ],
  "kids-shampoo": [
    "One wash for a child’s hair and body.",
    "Kids’ bath time"
  ],
  "kids-cream": [
    "A cream for a child’s haircare routine.",
    "Kids’ hair care"
  ],
  "beard-oil": [
    "A beard oil for the conditioning step of everyday grooming.",
    "Beard conditioning"
  ],
  "beard-wash": [
    "A dedicated wash for beard cleansing.",
    "Beard cleansing"
  ],
  "beard-balm": [
    "A balm for shaping and grooming facial hair.",
    "Beard styling"
  ],
  "beard-moisturiser": [
    "A spray conditioner for the conditioning step of a beard-care routine.",
    "Beard conditioning"
  ]
};

export const productRoutine: Readonly<Record<string, string | undefined>> = {
  "gentle-facial-cleanser": "Cleansing comes first in a routine, before a moisturiser or serum. Work gently without scrubbing.",
  "hydrating-facial-toner": "If you use a toner, it fits after cleansing and before a serum or moisturiser. Toner is optional in a basic routine.",
  "vitamin-c-serum": "The serum step comes after cleansing and before moisturiser. In a daytime routine, finish with sunscreen.",
  "hyaluronic-acid-serum": "Use the serum step before moisturiser rather than in place of it.",
  "niacinamide-serum": "Serums fit between cleansing and moisturiser. Introduce new products one at a time so you can see how your skin responds.",
  "retinol-night-serum": "Retinol is generally an evening routine step. Exact frequency and compatibility depend on the formula. This listing does not specify a concentration.",
  "daily-facial-moisturiser": "Moisturising follows cleansing and any serum step. For daytime, sunscreen goes last.",
  "nourishing-night-cream": "Night cream fits toward the end of an evening skincare routine, after cleansing.",
  "facial-exfoliating-scrub": "Exfoliation is an optional step, not a requirement for a simple routine. Avoid scrubbing hard or using a scrub on irritated skin.",
  "sunscreen-spf50": "In a morning routine, sunscreen goes after moisturiser and before makeup. The amount, reapplication and water-resistance information are product-specific.",
  "purifying-clay-mask": "A mask is an optional step, separate from daily cleansing and moisturising. Wear time varies by formula.",
  "hydrating-eye-cream": "Eye care is an optional step near moisturising. Keep cosmetics out of your eyes.",
  "micellar-cleansing-water": "Micellar water fits in the cleansing step or when taking off makeup before the rest of your evening routine.",
  "nourishing-facial-oil": "Facial oil is an optional finishing step. It doesn’t replace sunscreen during the day.",
  "moisturising-lip-balm": "Lip balm fits alongside face care whenever your lips feel dry.",
  "kids-lotion": "Body lotion fits after bath time. For children’s products, confirm age suitability with Derma Delight before use.",
  "kids-shampoo": "Hair and body wash fits into bath time. For children’s products, confirm age suitability with Derma Delight before use.",
  "kids-cream": "Hair cream fits into the hair-care part of a routine. Ask Derma Delight whether this formula is leave-in or rinse-out and which ages it suits.",
  "beard-oil": "Beard oil fits into the conditioning step after beard cleansing.",
  "beard-wash": "Beard wash is the cleansing step before a conditioning or styling product.",
  "beard-balm": "Beard balm fits into the styling step after beard cleansing.",
  "beard-moisturiser": "Beard conditioner fits after cleansing, before styling. Directions vary by formula."
};
