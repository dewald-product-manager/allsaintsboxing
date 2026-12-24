// Digitised from the academy's paper forms (membership agreement, indemnity, code of conduct,
// landlord disclaimer). Wording is kept close to the originals; only the disciplines were
// narrowed to boxing. TODO: the academy's attorney should approve this text before launch.

export type Clause = { title: string; items: string[] };

export const agreement: Clause[] = [
  {
    title: "Membership plan and term",
    items: [
      "The member chooses one standard plan: Basic (R650 a month, 2 classes a week), Intermediate (R850 a month, 3 classes a week) or Advanced (R1 250 a month, 4 classes a week). Fees are payable monthly in advance, in South African Rand.",
      "Private and small-group performance training packages may be added at any time by separate arrangement and are billed once-off when booked.",
      "The agreement starts on the commencement date and runs for a fixed initial term of 12 months, in line with section 14 of the Consumer Protection Act 68 of 2008.",
      "After the initial term, membership continues month to month unless either party gives 20 business days' written notice.",
    ],
  },
  {
    title: "Fees and payment",
    items: [
      "Fees are payable on or before the 1st of each month by debit order, EFT or cash.",
      "Where the member chooses debit order, the member authorises the academy to debit the nominated account on the agreed date.",
      "A payment not received within 7 days of the due date is overdue. An administration fee may be charged and access may be suspended until the account is up to date.",
      "Fees are reviewed annually. The academy will give at least 20 business days' written notice of any increase.",
      "Registration, equipment and grading fees, where they apply, are charged separately.",
    ],
  },
  {
    title: "Cancellation",
    items: [
      "The member may cancel at any time by giving 20 business days' written notice.",
      "If the member cancels during the initial term, the academy may charge a reasonable cancellation penalty as allowed by the Consumer Protection Act.",
      "The academy may suspend or end a membership for abusive, violent, dishonest or unsafe conduct.",
      "Missed classes are not refunded or carried over, except under an approved freeze.",
    ],
  },
  {
    title: "Access, classes and bookings",
    items: [
      "The academy is open from 04:30 to 20:30 daily, with classes held hourly.",
      "5 km and 10 km runs take place daily at 18:00 and are included where the member's plan provides for them.",
      "Sparring takes place on Fridays (all day) and Saturday mornings, only under coach supervision and with a coach's approval.",
      "Booking is essential and class capacity is limited.",
    ],
  },
  {
    title: "Health, risk and protective equipment",
    items: [
      "The member confirms they are in good health and have disclosed any condition that may affect their ability to train safely.",
      "The member understands that boxing and strength and conditioning training carry a risk of injury, and voluntarily accepts that risk.",
      "The member indemnifies the academy, its coaches and staff against claims arising from participation, except where loss is caused by the academy's gross negligence or intentional misconduct.",
      "Appropriate protective equipment must be worn when instructed, and always when sparring.",
      "Sparring is voluntary. No member will be made to spar.",
      "Nothing in this agreement limits the member's rights under the Consumer Protection Act.",
    ],
  },
  {
    title: "Freezing a membership",
    items: [
      "A member may apply in writing to freeze their membership because of injury, illness, pregnancy or travel. Freezes are subject to the academy's approval.",
      "Approved freeze periods do not count towards the 12-month initial term.",
    ],
  },
  {
    title: "Personal information",
    items: [
      "The academy processes the member's personal information, including health and emergency contact details, only to administer the membership and keep the member safe, in line with the Protection of Personal Information Act 4 of 2013 (POPIA).",
      "The member chooses separately whether the academy may use photos or video of them for marketing.",
    ],
  },
  {
    title: "Members under 18",
    items: [
      "A parent or legal guardian must complete the consent section and accepts this agreement on the minor's behalf.",
    ],
  },
];

export const indemnity: Clause[] = [
  {
    title: "Participation and risks",
    items: [
      "The participant takes part voluntarily in boxing training, conditioning and, where approved, sparring.",
      "The participant understands these activities carry risks including falls, sprains, fractures, concussion and, in rare cases, serious injury or death.",
    ],
  },
  {
    title: "Health and fitness",
    items: [
      "The participant confirms they are medically fit to train, or has disclosed any condition, injury or medication that may affect them, and will tell a coach if their health changes.",
    ],
  },
  {
    title: "Rules",
    items: [
      "Follow coaches' instructions. Use equipment only as intended. Wear protective gear when required. Treat everyone with respect. Report hazards. Stop immediately when told to. Never train under the influence of alcohol or drugs.",
    ],
  },
  {
    title: "Acceptance of risk and indemnity",
    items: [
      "The participant accepts the risks above and, as far as South African law allows, indemnifies All Saints Boxing Academy, its owners, coaches, staff and the property owner (World Risk) against claims for injury, illness, death, or loss of or damage to property arising from participation, use of the facilities, or the acts of other participants.",
      "Personal belongings are brought onto the premises at the participant's own risk.",
    ],
  },
  {
    title: "Medical emergencies",
    items: [
      "The participant consents to the academy obtaining emergency medical help on their behalf. Medical costs remain the participant's responsibility.",
    ],
  },
  {
    title: "Severability",
    items: ["If any part of this indemnity is found unenforceable, the rest remains in force."],
  },
];

export const conduct: Clause[] = [
  {
    title: "Hygiene",
    items: [
      "Bring your own towel and wipe down equipment after use.",
      "Wear clean training clothes and closed shoes.",
      "Use the sanitising stations. They are compulsory.",
    ],
  },
  {
    title: "Respect",
    items: ["Keep noise reasonable and treat coaches, members and visitors with respect."],
  },
  {
    title: "Payment and access",
    items: ["Only members whose accounts are paid up may train."],
  },
  {
    title: "Bookings and punctuality",
    items: ["Arrive on time. Cancel in advance if you can't make a class. Repeated no-shows lead to booking restrictions."],
  },
  {
    title: "Safety and equipment",
    items: [
      "Protective gear is compulsory for sparring.",
      "Sparring happens only on Fridays and Saturday mornings, under supervision.",
    ],
  },
  {
    title: "General conduct",
    items: [
      "No firearms are allowed on the premises.",
      "Members may not approach or question World Risk employees about World Risk, its business, staff, clients or operations. Direct all enquiries to All Saints Boxing Academy management.",
      "No smoking, vaping, alcohol or drugs.",
      "Don't film or photograph other members without their consent.",
      "Phones on silent on the training floor.",
      "Valuables are your own responsibility.",
      "Under-18s must be supervised.",
    ],
  },
  {
    title: "Enforcement",
    items: ["Breaking these rules may lead to a warning, suspension or cancellation of membership."],
  },
];

export const landlordDisclaimer =
  "All Saints Boxing Academy occupies its premises as a tenant of World Risk. World Risk is not liable for any injury, loss or damage suffered by any person on the premises. All Saints Boxing Academy is solely responsible for its own operations and insurance.";
