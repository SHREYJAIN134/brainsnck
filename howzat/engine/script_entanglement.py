# "Delhi me UP, Mumbai me DOWN?! Entanglement" — Hinglish quantum explainer script.
# Each line: (speed, pause_after_seconds, [(caption_roman, tts_devanagari, keyword, colour), ...])
LINES = [
    (1.10, 0.30, [("Tum Delhi,", "तुम दिल्ली,", "Delhi", "y"),
                  ("dost Mumbai...", "दोस्त मुंबई...", "Mumbai", "y"),
                  ("dono ke paas", "दोनों के पास", "", ""),
                  ("jude particles.", "जुड़े पार्टिकल्स।", "jude", "g")]),
    (1.10, 0.20, [("Tumne naapa: UP.", "तुमने नापा: अप।", "UP", "y")]),
    (1.10, 0.25, [("Usi pal dost ka:", "उसी पल दोस्त का:", "Usi", "y"),
                  ("DOWN!", "डाउन!", "DOWN", "r"),
                  ("Hamesha ulta.", "हमेशा उल्टा।", "ulta", "r")]),
    (1.10, 0.25, [("Ise kehte hain", "इसे कहते हैं", "", ""),
                  ("entanglement.", "एन्टैंगलमेंट।", "entanglement", "g")]),
    (1.10, 0.25, [("Par message nahi jaata,", "पर मैसेज नहीं जाता,", "message", "r"),
                  ("result random hai.", "रिज़ल्ट रैंडम है।", "random", "y")]),
    (1.10, 0.35, [("Isse lock bante hain", "इससे लॉक बनते हैं", "lock", "y"),
                  ("jo chori pakad lein!", "जो चोरी पकड़ लें!", "chori", "g")]),
    (1.10, 0.00, [("Quantum ke", "क्वांटम के", "Quantum", "y"),
                  ("aise raaz...", "ऐसे राज़...", "raaz", "y"),
                  ("follow karo!", "फ़ॉलो करो!", "follow", "g")]),
]
