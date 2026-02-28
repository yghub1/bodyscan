import type { BodySystemDefinition } from '../types';

export const BODY_SYSTEMS: BodySystemDefinition[] = [
  {
    id: 'general-health',
    name: 'General Health',
    icon: '\u{1FA7A}',
    questions: [
      'How is your overall energy level?',
      'Have you noticed any changes in your sleep patterns?',
      'Are you experiencing any unusual fatigue or weakness?',
    ],
  },
  {
    id: 'cardiovascular',
    name: 'Cardiovascular System',
    icon: '\u2764\uFE0F',
    questions: [
      'Do you experience any chest pain or discomfort, shortness of breath, or palpitations?',
      'Do you exercise regularly?',
      'What is your resting heart rate?',
    ],
  },
  {
    id: 'respiratory',
    name: 'Respiratory System',
    icon: '\uD83D\uDCA8',
    questions: [
      'Do you experience any difficulty breathing, wheezing, or coughing?',
      'Have you been exposed to any environmental toxins?',
    ],
  },
  {
    id: 'gastrointestinal',
    name: 'Gastrointestinal System',
    icon: '\uD83E\uDDB7',
    questions: [
      'Do you experience any bloating, constipation, diarrhea, or other digestive issues?',
      'Are you experiencing any unexplained weight loss or gain?',
    ],
  },
  {
    id: 'musculoskeletal',
    name: 'Musculoskeletal System',
    icon: '\uD83E\uDDB4',
    questions: [
      'Do you experience any joint pain, stiffness, or weakness?',
      'Have you noticed any changes in your flexibility or range of motion?',
      'Do you exercise regularly?',
    ],
  },
  {
    id: 'nervous-system',
    name: 'Nervous System',
    icon: '\uD83E\uDDE0',
    questions: [
      'Have you experienced any recent changes in your memory or cognition?',
      'Do you experience any headaches, dizziness, or balance problems?',
    ],
  },
  {
    id: 'skin',
    name: 'Skin',
    icon: '\u270B',
    questions: [
      'Do you have any unusual moles, rashes, or lesions?',
      'Have you noticed any changes in the color or texture of your skin?',
      'Do you wear sunscreen regularly?',
    ],
  },
  {
    id: 'eyes',
    name: 'Eyes',
    icon: '\uD83D\uDC41\uFE0F',
    questions: [
      'Have you experienced any changes in your vision or eye health?',
      'Do you wear corrective lenses?',
      'When was your last eye exam?',
    ],
  },
  {
    id: 'ears-nose-throat',
    name: 'Ears / Nose / Throat',
    icon: '\uD83D\uDC42',
    questions: [
      'Do you experience any hearing loss, tinnitus, or other ear-related issues?',
      'Do you experience any sinus or allergy-related symptoms?',
    ],
  },
  {
    id: 'dental',
    name: 'Dental Health',
    icon: '\uD83E\uDDB7',
    questions: [
      'Do you experience any tooth pain or sensitivity?',
      'When was your last dental exam?',
    ],
  },
  {
    id: 'reproductive',
    name: 'Reproductive Health',
    icon: '\u2695\uFE0F',
    questions: [
      'Do you experience any erectile dysfunction or other sexual dysfunction?',
      'When was your last prostate exam (if applicable)?',
    ],
  },
  {
    id: 'endocrine',
    name: 'Endocrine System',
    icon: '\u2696\uFE0F',
    questions: [
      'Have you noticed any changes in your appetite, thirst, or weight?',
      'Are you experiencing any unusual sweating, hot flashes, or other hormonal symptoms?',
      'When was your last blood glucose and cholesterol test?',
    ],
  },
];
