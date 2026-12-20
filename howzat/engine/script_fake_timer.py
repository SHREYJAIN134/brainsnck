# "Sirf 2 MINUTE bache... ya NAKLI timer?!" — Hinglish explainer script (false urgency: fake countdown timers).
# Each line: (speed, pause_after_seconds, [(caption_roman, tts_devanagari, keyword, colour), ...])
# colour: 'y' yellow (default), 'g' green, 'r' red, '' no keyword
LINES = [
    (1.10, 0.30, [("Jacket pe timer...", "जैकेट पे टाइमर...", "timer", "y"),
                  ("sirf 2 MINUTE", "सिर्फ़ दो मिनट", "MINUTE", "r"),
                  ("bache!", "बचे!", "bache", "r")]),
    (1.10, 0.30, [("Ghabra ke", "घबरा के", "Ghabra", "y"),
                  ("khareed liya?", "ख़रीद लिया?", "khareed", "y")]),
    (1.10, 0.25, [("Ek study:", "एक स्टडी:", "study", "y"),
                  ("11 hazaar", "ग्यारह हज़ार", "11", "y"),
                  ("shopping sites...", "शॉपिंग साइट्स...", "sites", "y")]),
    (1.10, 0.30, [("Har 5 me se", "हर पाँच में से", "5", "y"),
                  ("2 timer", "दो टाइमर", "2", "r"),
                  ("NAKLI nikle!", "नक़ली निकले!", "NAKLI", "r")]),
    (1.10, 0.30, [("Zero hua...", "ज़ीरो हुआ...", "Zero", "y"),
                  ("phir se shuru,", "फिर से शुरू,", "shuru", "r"),
                  ("offer wahi!", "ऑफ़र वही!", "wahi", "r")]),
    (1.10, 0.35, [("Ye hai", "ये है", "", ""),
                  ("false urgency...", "फ़ॉल्स अर्जेंसी...", "urgency", "r"),
                  ("India me banned!", "इंडिया में बैन्ड!", "banned", "g")]),
    (1.10, 0.00, [("Business ke", "बिज़नेस के", "Business", "y"),
                  ("aise raaz...", "ऐसे राज़...", "raaz", "y"),
                  ("follow karo!", "फ़ॉलो करो!", "follow", "g")]),
]
