# "Train me biscuit diya... chor pakde kaise gaye?" — Hinglish explainer script (biscuit-drugging gang, Malabar Express).
# Each line: (speed, pause_after_seconds, [(caption_roman, tts_devanagari, keyword, colour), ...])
# colour: 'y' yellow (default), 'g' green, 'r' red, '' no keyword
LINES = [
    (1.10, 0.30, [("Train me", "ट्रेन में", "Train", "y"),
                  ("anjaan ne", "अनजान ने", "anjaan", "r"),
                  ("biscuit diya...", "बिस्किट दिया...", "biscuit", "y")]),
    (1.10, 0.30, [("Aankh khuli...", "आँख खुली...", "Aankh", "y"),
                  ("phone, laptop,", "फ़ोन, लैपटॉप,", "phone,", "y"),
                  ("paise", "पैसे", "paise", "y"),
                  ("GAYAB!", "ग़ायब!", "GAYAB!", "r")]),
    (1.10, 0.30, [("Biscuit me", "बिस्किट में", "Biscuit", "y"),
                  ("neend ki dawa thi.", "नींद की दवा थी।", "neend ki dawa", "r")]),
    (1.10, 0.30, [("RPF ne", "आरपीएफ ने", "RPF", "g"),
                  ("station-station", "स्टेशन स्टेशन", "station-station", "y"),
                  ("CCTV khangala...", "सीसीटीवी खंगाला...", "CCTV", "g")]),
    (1.10, 0.30, [("Kozhikode pe", "कोझिकोड पे", "Kozhikode", "y"),
                  ("teen chehre", "तीन चेहरे", "teen chehre", "r"),
                  ("dikhe.", "दिखे।", "", "")]),
    (1.10, 0.40, [("Lodge se", "लॉज से", "Lodge", "y"),
                  ("number mila...", "नंबर मिला...", "number", "g"),
                  ("teeno", "तीनों", "teeno", "y"),
                  ("pakde gaye!", "पकड़े गए!", "pakde", "g")]),
    (1.10, 0.00, [("Aise aur", "ऐसे और", "", ""),
                  ("railway raaz...", "रेलवे राज़...", "railway raaz", "y"),
                  ("follow karo!", "फ़ॉलो करो!", "follow", "g")]),
]
