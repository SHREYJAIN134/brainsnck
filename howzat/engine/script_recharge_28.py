# "Mahina 30 din ka... recharge 28 ka?!" — Hinglish explainer script (28-day 'monthly' prepaid plans = 13 recharges a year).
# Each line: (speed, pause_after_seconds, [(caption_roman, tts_devanagari, keyword, colour), ...])
# colour: 'y' yellow (default), 'g' green, 'r' red, '' no keyword
LINES = [
    (1.10, 0.30, [("Ek tareekh ko", "एक तारीख़ को", "tareekh", "y"),
                  ("recharge...", "रिचार्ज...", "recharge", "y"),
                  ("aur 29 ko PHIR?!", "और उनतीस को फिर?!", "PHIR", "r")]),
    (1.10, 0.30, [("Kyunki ye 'mahina'", "क्योंकि ये 'महीना'", "mahina", "y"),
                  ("30 nahi...", "तीस नहीं...", "30", "y"),
                  ("28 din ka hai!", "अट्ठाईस दिन का है!", "28", "r")]),
    (1.10, 0.30, [("Har mahine", "हर महीने", "mahine", "y"),
                  ("2 din kam...", "दो दिन कम...", "2", "r"),
                  ("saal me 13 recharge!", "साल में तेरह रिचार्ज!", "13", "r")]),
    (1.10, 0.30, [("299 wala plan?", "दो सौ निन्यानवे वाला प्लान?", "299", "y"),
                  ("Ek recharge", "एक रिचार्ज", "recharge", "y"),
                  ("EXTRA!", "एक्स्ट्रा!", "EXTRA", "r")]),
    (1.10, 0.40, [("Wo 299...", "वो दो सौ निन्यानवे...", "299", "y"),
                  ("seedha company", "सीधा कंपनी", "company", "r"),
                  ("ki jeb me!", "की जेब में!", "jeb", "r")]),
    (1.10, 0.00, [("Business ke", "बिज़नेस के", "Business", "y"),
                  ("aise raaz...", "ऐसे राज़...", "raaz", "y"),
                  ("follow karo!", "फ़ॉलो करो!", "follow", "g")]),
]
