# "Sikka hawa me... heads ya tails?! Superposition" — Hinglish quantum explainer script.
# Each line: (speed, pause_after_seconds, [(caption_roman, tts_devanagari, keyword, colour), ...])
# colour: 'y' yellow (default), 'g' green, 'r' red, '' no keyword
LINES = [
    (1.10, 0.30, [("Sikka hawa me", "सिक्का हवा में", "Sikka", "y"),
                  ("ghooma...", "घूमा...", "ghooma", "y"),
                  ("heads ya tails?", "हेड्स या टेल्स?", "tails", "y")]),
    (1.10, 0.25, [("Natija pehle se tay,", "नतीजा पहले से तय,", "tay", "y"),
                  ("bas pata nahi.", "बस पता नहीं।", "pata", "y")]),
    (1.10, 0.25, [("Qubit?", "क्यूबिट?", "Qubit", "y"),
                  ("Sach me 0 aur 1", "सच में ज़ीरो और वन", "0", "y"),
                  ("ka MIX!", "का मिक्स!", "MIX", "r")]),
    (1.10, 0.25, [("Ise kehte hain", "इसे कहते हैं", "", ""),
                  ("superposition.", "सुपरपोज़िशन।", "superposition", "g")]),
    (1.10, 0.25, [("Naapte hi", "नापते ही", "Naapte", "y"),
                  ("mix toota...", "मिक्स टूटा...", "toota", "r"),
                  ("0 ya 1.", "ज़ीरो या वन।", "0", "y")]),
    (1.10, 0.35, [("Quantum computer", "क्वांटम कंप्यूटर", "computer", "y"),
                  ("isi pe chalta hai!", "इसी पे चलता है!", "chalta", "g")]),
    (1.10, 0.00, [("Quantum ke", "क्वांटम के", "Quantum", "y"),
                  ("aise raaz...", "ऐसे राज़...", "raaz", "y"),
                  ("follow karo!", "फ़ॉलो करो!", "follow", "g")]),
]
