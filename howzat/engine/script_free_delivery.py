# "49 aur daalo... delivery FREE?" — Hinglish explainer script (free-delivery threshold: spend more to skip the fee).
# Each line: (speed, pause_after_seconds, [(caption_roman, tts_devanagari, keyword, colour), ...])
# colour: 'y' yellow (default), 'g' green, 'r' red, '' no keyword
LINES = [
    (1.10, 0.30, [("Cart 150 ka...", "कार्ट एक सौ पचास का...", "150", "y"),
                  ("app bola:", "ऐप बोला:", "app", "y"),
                  ("49 aur daalo,", "उनचास और डालो,", "49", "r"),
                  ("delivery FREE!", "डिलीवरी फ़्री!", "FREE", "g")]),
    (1.10, 0.30, [("Tumne chocolate", "तुमने चॉकलेट", "chocolate", "y"),
                  ("daal di.", "डाल दी.", "", "")]),
    (1.10, 0.30, [("100 ka order", "सौ का ऑर्डर", "100", "y"),
                  ("ho ya 300 ka...", "हो या तीन सौ का...", "300", "y"),
                  ("delivery kharcha", "डिलीवरी खर्चा", "kharcha", "y"),
                  ("lagbhag same.", "लगभग सेम.", "same", "r")]),
    (1.10, 0.30, [("Isliye app ne", "इसलिए ऐप ने", "app", "y"),
                  ("free delivery", "फ़्री डिलीवरी", "free", "g"),
                  ("149 se 199", "एक सौ उनचास से एक सौ निन्यानवे", "199", "r"),
                  ("kar di!", "कर दी!", "", "")]),
    (1.10, 0.40, [("Deal tumhe lagi...", "डील तुम्हें लगी...", "Deal", "y"),
                  ("cart app ka", "कार्ट ऐप का", "app", "y"),
                  ("BADA hua!", "बड़ा हुआ!", "BADA", "r")]),
    (1.10, 0.00, [("Business ke", "बिज़नेस के", "Business", "y"),
                  ("aise raaz...", "ऐसे राज़...", "raaz", "y"),
                  ("follow karo!", "फ़ॉलो करो!", "follow", "g")]),
]
