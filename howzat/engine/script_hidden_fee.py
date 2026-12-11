# "23 rupaye ka fee... aur 30 HAZAAR ka jhatka!" — Hinglish explainer script (Rs 23 platform fee, Kalahandi consumer commission orders Rs 30,023).
# Each line: (speed, pause_after_seconds, [(caption_roman, tts_devanagari, keyword, colour), ...])
# colour: 'y' yellow (default), 'g' green, 'r' red, '' no keyword
LINES = [
    (1.10, 0.30, [("Hoodie order kiya...", "हुडी ऑर्डर किया...", "Hoodie", "y"),
                  ("bill me 23 rupaye", "बिल में तेईस रुपये", "23 rupaye", "r"),
                  ("ka 'platform fee'!", "का प्लैटफ़ॉर्म फ़ी!", "platform fee", "r")]),
    (1.10, 0.30, [("Ladki seedha", "लड़की सीधा", "Ladki", "y"),
                  ("consumer COURT pahunchi.", "कंज़्यूमर कोर्ट पहुंची.", "COURT", "y")]),
    (1.10, 0.30, [("Rule hai:", "रूल है:", "Rule", "y"),
                  ("har charge", "हर चार्ज", "charge", "y"),
                  ("PEHLE dikhao.", "पहले दिखाओ.", "PEHLE", "g")]),
    (1.10, 0.30, [("Listing pe fee", "लिस्टिंग पे फ़ी", "Listing", "y"),
                  ("dikhi hi nahi...", "दिखी ही नहीं...", "nahi", "r"),
                  ("UNFAIR!", "अनफ़ेयर!", "UNFAIR", "r")]),
    (1.10, 0.40, [("Faisla: 23 wapas...", "फ़ैसला: तेईस वापस...", "23 wapas", "g"),
                  ("upar se", "ऊपर से", "", ""),
                  ("30 HAZAAR!", "तीस हज़ार!", "30 HAZAAR", "g")]),
    (1.10, 0.00, [("Aise aur", "ऐसे और", "", ""),
                  ("raaz ke liye...", "राज़ के लिए...", "raaz", "y"),
                  ("follow karo!", "फ़ॉलो करो!", "follow", "g")]),
]
