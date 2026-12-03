/*
 * Questions and answers
 * Edit the QA list below to change the questions on the Q&A page.
 */
/* Q&A */
var QA = [
  [
    "What products do you offer?",
    "UV sheets, PLD film, PVC panels, fluted panels and WPC louvers, each in many designs. Open Catalogues to see them all.",
  ],
  [
    "Do you make all these finishes yourselves?",
    "Yes, UV sheets, PLD film, PVC and fluted panels and WPC louvers are made at our factory.",
  ],
  [
    "How do I get prices?",
    "Use Build your 3 pack or the room tool to send a request, and our team will quote you.",
  ],
  [
    "What is the 3 pack?",
    "Pick any three finishes, add your name, phone and area, and our team sends one combined quote.",
  ],
  [
    "Can I see a panel on my own wall before buying?",
    "Yes. Open Room, upload a photo of your room, choose a catalogue and design, then move and resize the panel on the wall.",
  ],
  [
    "Where are these panels used?",
    "They are decorative wall and ceiling panels for interiors such as homes, shops, offices and showrooms.",
  ],
  [
    "How do I find my nearest dealer?",
    "Tap the location button at the top and choose your country, state and city. Dealers for your area are shown on the Home and Dealers pages.",
  ],
  ["Can I become a dealer?", "Yes. Fill in the Join form, choose Dealer, and we will call you."],
  [
    "How do I become a distributor?",
    "Fill in the Join form, choose Distributor, and our team will contact you.",
  ],
  [
    "Do you supply across India?",
    "Choose your region and district in a quote request and we will confirm supply to your area.",
  ],
  [
    "Can I get a bulk quote?",
    "Yes. Send a request through Build your 3 pack and mention your quantity when our team calls you.",
  ],
  [
    "Can I get a sample?",
    "Send a request and tell our team you need a sample. They will guide you.",
  ],
  [
    "Do you add new designs?",
    "We add new designs and catalogues from time to time, so check the Catalogues page again.",
  ],
  [
    "How soon will you contact me?",
    "After you send a request, our team calls you on the phone number you entered.",
  ],
  [
    "Do dealers have a login?",
    "Yes. Dealers can use the Login button to see and update the customer queries sent to them.",
  ],
];
$("#qas").innerHTML = QA.map(function (a) {
  return '<div class="qa">' + a[0] + "<p>" + a[1] + "</p></div>";
}).join("");
$$(".qa").forEach(function (e) {
  e.onclick = function () {
    e.classList.toggle("on");
  };
});
