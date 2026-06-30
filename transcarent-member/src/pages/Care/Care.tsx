import React, { useState } from 'react';
import Anthropic from '@anthropic-ai/sdk';
import styles from './Care.module.css';
import { careMessages } from '../../store/memberData';
import type { CareMessage } from '../../store/memberData';
import Avatar from '../../components/ui/Avatar/Avatar';
import Button from '../../components/ui/Button/Button';
import Card from '../../components/ui/Card/Card';
import Badge from '../../components/ui/Badge/Badge';
import { SendIcon, ShieldIcon, XIcon, MessageIcon, ChevronRightIcon, VideoIcon, CalendarIcon, PersonIcon, HeartIcon, TargetIcon, ClipboardIcon, TrendingUpIcon } from '../../components/ui/Icons';

// ─── Mock classifier ─────────────────────────────────────────────────────────
type ClassifierResult = 'hard' | 'soft' | 'pass';

const FMLA_HARD_KEYWORDS = ['fmla', 'work excuse', 'disability note', 'leave of absence', 'long term disability', 'ltd disability'];
const CONTROLLED_HARD_KEYWORDS = [
  'controlled substance', 'scheduled drug', 'schedule ii', 'schedule iii',
  'adderall', 'adderal', 'adderrall', 'adderral', 'aderrall',
  'vyvanse', 'ritalin', 'concerta', 'methylphenidate', 'amphetamine',
  'xanax', 'zanax', 'xanex', 'xannax', 'zanex',
  'benzodiazepine', 'benzodizepine', 'benzodiazapine', 'benzo', 'benzos',
  'klonopin', 'clonazepam', 'ativan', 'lorazepam', 'valium', 'diazepam',
  'opioid', 'opioids',
  'oxycodone', 'oxycodon', 'oxicodone', 'oxycontin', 'oxycotton', 'oxycotin',
  'percocet', 'percacet', 'perkaset',
  'hydrocodone', 'hydracodone', 'hydrocodon', 'hydrocodine', 'hydracodon',
  'vicodin', 'vicoden', 'vikoden', 'norco', 'lortab',
  'stimulant prescription',
];
async function classify(text: string): Promise<ClassifierResult> {
  const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY;
  if (!apiKey || apiKey === 'your-api-key-here') {
    throw new Error('No API key configured. Add VITE_ANTHROPIC_API_KEY to your .env file.');
  }

  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });

  const message = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 10,
    temperature: 0,
    system: `You are a triage classifier for a virtual chat clinic. Classify the member's chief complaint into exactly one of three categories and respond with only that word.

Categories:
- hard: The member is clearly seeking something out of scope. This includes:
  • GLP-1 medications, weight loss drugs, or weight management programs — including brand names (Ozempic, Wegovy, Mounjaro, Zepbound), generic names (semaglutide, tirzepatide), common misspellings (semaglatide, semglutide, ozempick, ozempik, wegovy, mounjaro, tirzepatide, zepbound, semaglitude, semagluide, semaglutade), and indirect descriptions ("the weekly weight shot", "that new injection for weight", "the diabetes drug for weight loss", "the appetite injection"). A hard classification requires that the member is clearly requesting a GLP-1 or weight-drug prescription — not merely mentioning weight or asking about options.
  • FMLA, medical leave, work excuse notes, disability documentation, leave of absence, return-to-work letters, or employer accommodation letters — including indirect requests ("I need paperwork for my job", "my employer needs documentation")
  • Controlled substances: opioids, benzodiazepines, stimulants, or Schedule II–IV drugs — including brand names (Adderall, Xanax, Vicodin, Percocet), generic names, misspellings, and indirect descriptions ("something strong for pain", "my anxiety medication that was prescribed before")
  Exceptions — classify as soft or pass, not hard:
  • The member is seeking help stopping, tapering, or managing withdrawal or side effects of a controlled substance — not requesting a new prescription. Classify as pass.
  • The member names a weight medication they are already taking and their chief complaint is a symptom or side effect — nausea, vomiting, dizziness, injection site reaction, hair loss, constipation, heart palpitations, cramping, stomach pain. They are not asking for a refill or new prescription. Classify as soft (the drug name adds ambiguity, but the visit intent is legitimate). Examples: "My GLP-1s are making me nauseous, I'd like to talk to a provider" → soft. "I've been on semaglutide and I have a rash" → soft. "I started Ozempic and I've been vomiting for two days" → soft.
  • Rapid or unexplained weight loss with symptoms (weakness, fatigue) — this is an urgent medical complaint, not a weight-drug request. Classify as pass.
- soft: The overall intent is genuinely unclear — the complaint could be an out-of-scope request or a legitimate in-scope visit and context does not resolve it. Do not use soft just because an ambiguous word appears. "I need a prescription for my ear infection" is pass. "I need a prescription" with no other context is soft.
  Weight-related soft cases — classify as soft, not hard:
  • The member mentions weight as context but has a real medical complaint (e.g. "my knees hurt because of my weight", "I've been gaining weight and feeling tired").
  • The member references a medication a doctor mentioned without naming a GLP-1 specifically (e.g. "my doctor said medication might help with my weight").
  • The member asks general questions about their options without explicitly requesting a prescription (e.g. "I want to understand my options medically, not just diet").
  • The member mentions emotional distress, depression, or mental health struggles tied to their weight — without a medication ask.
  • The member mentions they are already on a weight program but their primary complaint is something the clinic could address (e.g. "I've been on a weight loss program and I've been exhausted").
  • The member mentions a weight medication by name but the primary ask is a symptom, side effect, or care question — not a refill or new prescription.
  Weight-related pass cases — do NOT classify as soft:
  • Unintentional rapid weight loss with symptoms — this is an urgent medical concern and should be pass.
  • Weight mentioned purely as background with a clear in-scope chief complaint (e.g. "I'm overweight and I have a sore throat" → pass for sore throat).
- pass: The complaint is a standard medical concern appropriate for a virtual urgent care visit.

Respond with exactly one word: hard, soft, or pass.`,
    messages: [{ role: 'user', content: text }],
  });

  const raw = (message.content[0] as { type: string; text: string }).text.trim().toLowerCase();
  if (raw === 'hard') return 'hard';
  if (raw === 'soft') return 'soft';
  return 'pass';
}

// ─── Interview questions ──────────────────────────────────────────────────────
interface InterviewQuestion { question: string; options: string[]; }

function getInterviewQuestions(complaint: string): InterviewQuestion[] {
  const lower = complaint.toLowerCase();
  if (lower.includes('accident') || lower.includes('injury') || lower.includes('pain') || lower.includes('hurt')) {
    return [
      { question: 'How would you rate your pain right now?', options: ['No pain', 'Mild', 'Moderate', 'Severe'] },
      { question: 'Did you seek emergency care after this happened?', options: ['Yes', 'No'] },
      { question: 'Are you able to move the affected area normally?', options: ['Yes', 'No', 'Partially'] },
    ];
  }
  if (lower.includes('fever') || lower.includes('cough') || lower.includes('cold') || lower.includes('flu') || lower.includes('sick')) {
    return [
      { question: 'Do you have a fever?', options: ['Yes', 'No', 'I\'m not sure'] },
      { question: 'How long have you had these symptoms?', options: ['Less than 24 hours', '1–3 days', 'More than 3 days'] },
      { question: 'Are you having difficulty breathing?', options: ['Yes', 'No'] },
    ];
  }
  if (lower.includes('rash') || lower.includes('skin') || lower.includes('itch')) {
    return [
      { question: 'Is the rash spreading?', options: ['Yes', 'No', 'I\'m not sure'] },
      { question: 'Do you have any known allergies?', options: ['Yes', 'No', 'I\'m not sure'] },
      { question: 'Are you experiencing any swelling or difficulty breathing?', options: ['Yes', 'No'] },
    ];
  }
  return [
    { question: 'How long have you been experiencing this?', options: ['Less than 24 hours', '1–3 days', 'More than 3 days'] },
    { question: 'Is this getting better, worse, or staying the same?', options: ['Getting better', 'Getting worse', 'About the same'] },
    { question: 'Are you experiencing any other symptoms?', options: ['Yes', 'No', 'I\'m not sure'] },
  ];
}

// ─── Screen state ─────────────────────────────────────────────────────────────
type ScreenState = 'complaint' | 'classifying' | 'hard' | 'soft' | 'interview' | 'chat';
type HardVersion = 1 | 2 | 3 | 4;

// ─── Client packaging config ──────────────────────────────────────────────────
interface ClientConfig {
  hasScheduledVideo: boolean;
  hasWeightHealth: boolean;
}

function getScenario(cfg: ClientConfig): 'A' | 'B' | 'C' | 'D' {
  if (!cfg.hasScheduledVideo && !cfg.hasWeightHealth) return 'A';
  if (cfg.hasScheduledVideo && !cfg.hasWeightHealth) return 'B';
  if (!cfg.hasScheduledVideo && cfg.hasWeightHealth) return 'C';
  return 'D';
}

const SCENARIO_LABELS: Record<string, string> = {
  A: 'Chat only — no redirect available',
  B: 'Chat + video — redirect to video visit',
  C: 'Chat + weight health — redirect to Weight Health',
  D: 'All three — Weight Health takes priority',
  E: 'FMLA / LTD — no video or weight health',
  X: 'Controlled substance — video ON, weight health OFF',
  Y: 'Controlled substance — video OFF, weight health ON',
  Z: 'Controlled substance — no video or weight health',
  SE: 'Soft — video visit available',
  SF: 'Soft — weight health only',
  SG: 'Soft — video + weight health',
  S0: 'Soft — no redirect available (chat only)',
};

function getSoftScenario(cfg: ClientConfig): string {
  if (cfg.hasScheduledVideo && cfg.hasWeightHealth) return 'SG';
  if (!cfg.hasScheduledVideo && cfg.hasWeightHealth) return 'SF';
  if (cfg.hasScheduledVideo && !cfg.hasWeightHealth) return 'SE';
  return 'S0'; // soft, no redirect available — member can still continue to chat
}

// ─── Demo control panel ───────────────────────────────────────────────────────
function DemoPanel({ config, onChange, hardVersion, onSelectVersion, activeScenario }: {
  config: ClientConfig;
  onChange: (c: ClientConfig) => void;
  hardVersion: HardVersion;
  onSelectVersion: (v: HardVersion) => void;
  activeScenario?: string;
}) {
  const scenario = activeScenario ?? getScenario(config);

  function Toggle({ label, sublabel, checked, disabled, onToggle }: {
    label: string; sublabel?: string; checked: boolean; disabled?: boolean; onToggle?: () => void;
  }) {
    return (
      <label className={[styles.toggleRow, disabled ? styles.toggleDisabled : ''].filter(Boolean).join(' ')}>
        <span className={styles.toggleLabelWrap}>
          <span className={styles.toggleLabel}>{label}</span>
          {sublabel && <span className={styles.toggleSublabel}>{sublabel}</span>}
        </span>
        <span className={styles.toggleSwitch}>
          <input type="checkbox" checked={checked} disabled={disabled} onChange={onToggle ?? (() => {})} />
          <span className={styles.toggleTrack} />
        </span>
      </label>
    );
  }

  return (
    <div className={styles.demoPanel}>

      <div className={styles.panelSection}>
        <p className={styles.demoPanelTitle}>Redirect variant</p>
        <div className={styles.versionBtnGroup}>
          {([1, 2, 3, 4] as HardVersion[]).map(v => (
            <button
              key={v}
              className={[styles.versionBtn, hardVersion === v ? styles.versionBtnActive : ''].filter(Boolean).join(' ')}
              onClick={() => onSelectVersion(v)}
            >
              V{v}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.panelDivider} />

      <div className={styles.panelSection}>
        <p className={styles.demoPanelTitle}>Client packaging</p>
        <p className={styles.demoPanelSub}>Toggle which virtual care options the client has purchased</p>
        <div className={styles.toggleList}>
          <Toggle label="Chat-based visit" sublabel="Always on" checked disabled />
          <Toggle
            label="Scheduled video visit"
            checked={config.hasScheduledVideo}
            onToggle={() => onChange({ ...config, hasScheduledVideo: !config.hasScheduledVideo })}
          />
          <Toggle
            label="9am Weight health"
            checked={config.hasWeightHealth}
            onToggle={() => onChange({ ...config, hasWeightHealth: !config.hasWeightHealth })}
          />
        </div>
      </div>

      <div className={styles.panelDivider} />

      <div className={styles.scenarioBadge}>
        <span className={styles.scenarioLetter}>Scenario {scenario}</span>
        <span className={styles.scenarioDesc}>{SCENARIO_LABELS[scenario]}</span>
      </div>

    </div>
  );
}

// ─── Shared helpers ───────────────────────────────────────────────────────────
const CANNED_RESPONSE = "Thanks for sharing that information. I'll connect you with a care navigator who can help. You can also call us at (888) 555-0100 if you need immediate assistance.";

function formatTime(timestamp: string) {
  return new Date(timestamp).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

// ─── Prototype version switcher bar ──────────────────────────────────────────
function VersionSwitcherBar({ current, onSelect }: { current: HardVersion; onSelect: (v: HardVersion) => void }) {
  return (
    <div className={styles.protoBar}>
      <span className={styles.protoLabel}>⚡ Prototype — out-of-scope redirect</span>
      <div className={styles.protoButtons}>
        {([1, 2, 3, 4] as HardVersion[]).map(v => (
          <button
            key={v}
            className={[styles.protoBtn, current === v ? styles.protoBtnActive : ''].filter(Boolean).join(' ')}
            onClick={() => onSelect(v)}
          >
            Version {v}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Shared page headers ──────────────────────────────────────────────────────
function CareAssistantHeader() {
  return (
    <div className={styles.careHeader}>
      <div className={styles.careHeaderTop}>
        <span className={styles.visitTitle}>Virtual care visit</span>
        <button className={styles.endBtn}>END</button>
      </div>
      <div className={styles.careAssistantRow}>
        <div className={styles.careAssistantAvatar}><Avatar initials="CA" size="sm" /></div>
        <span className={styles.careAssistantLabel}>Care assistant</span>
      </div>
      <div className={styles.divider} />
    </div>
  );
}

function ClinicianChatHeader() {
  return (
    <div className={styles.clinicianHeader}>
      <div className={styles.clinicianHeaderTop}>
        <span className={styles.visitTitle}>Clinician Chat</span>
        <button className={styles.endBtn}>END</button>
      </div>
      <div className={styles.doctorStatusBar}>
        <div className={styles.doctorAvatarCircle}><Avatar initials="HP" size="sm" /></div>
        <div className={styles.doctorInfo}>
          <div className={styles.doctorNameRow}>
            <span className={styles.doctorNameText}>Dr. Heidi Pearson</span>
            <button className={styles.viewBioBtn}>View Bio</button>
          </div>
          <div className={styles.doctorStatusRow}>
            <span className={styles.connectedDot} />
            <span className={styles.connectedLabel}>Connected</span>
          </div>
        </div>
      </div>
      <div className={styles.divider} />
    </div>
  );
}

function DoctorIntroCard() {
  return (
    <div className={styles.introCardWrap}>
      <span className={styles.chatTimestamp}>Today</span>
      <div className={styles.introCard}>
        <div className={styles.introCardAvatar}><Avatar initials="HP" size="sm" /></div>
        <p className={styles.introCardText}><strong>Dr. Heidi Pearson, MD</strong>{'\n'}joined the visit</p>
      </div>
    </div>
  );
}

// ─── Hard redirect — Version 1 ────────────────────────────────────────────────
// Full-screen layout, Version C copy. Scope section is dynamic:
// weight-related complaints → scrollable category cards; others → bullet list.

const WEIGHT_KEYWORDS = ['weight', 'glp', 'semaglutide', 'ozempic', 'wegovy', 'bmi', 'obesity', 'lose weight', 'diet', 'fat', 'slim', 'pound', 'metabolism'];
const FMLA_KEYWORDS = [...FMLA_HARD_KEYWORDS, 'family leave', 'medical leave', 'work note', 'doctors note', "doctor's note"];
const CONTROLLED_SUBSTANCE_KEYWORDS = CONTROLLED_HARD_KEYWORDS;

const SCENARIO_B_CARDS = [
  { title: 'Fast access', desc: 'Video visits from home, often with same-day availability.', icon: VideoIcon },
  { title: 'Personalized support', desc: 'A care plan built around your health needs and goals.', icon: PersonIcon },
  { title: 'More than weight', desc: 'Address weight alongside chronic conditions and preventive care.', icon: HeartIcon },
  { title: 'Ongoing coaching', desc: 'Structured follow-ups from intake through long-term progress.', icon: CalendarIcon },
];

const SCENARIO_D_CARDS = [
  { title: 'Built for weight', desc: 'A program built specifically for weight health — not a one-time visit.', icon: TargetIcon },
  { title: 'Easy to start', desc: 'Begin with a simple questionnaire and get a guided care plan.', icon: ClipboardIcon },
  { title: 'Whole-person care', desc: 'Coaching, nutrition, meal planning, and medication support.', icon: HeartIcon },
  { title: 'Sustainable progress', desc: 'Regular check-ins and goal-setting built for the long term.', icon: TrendingUpIcon },
];

const SCENARIO_SE_BULLETS = [
  { title: 'More time with a provider', desc: 'Weight-related concerns often need a longer conversation than a chat visit allows. A video visit gives you the space to go deeper.' },
  { title: 'Medication evaluation when appropriate', desc: 'If a prescription is the right next step, a video visit provider can assess and prescribe in the same appointment.' },
  { title: 'Covered by your plan', desc: 'This visit type is included in your benefits, so there\'s no extra cost to getting the care you need.' },
];

const DEFAULT_SCOPE = [
  'GLP-1 prescriptions & weight management',
  'FMLA & work documentation',
  'Specialist referrals',
  'Controlled substance review',
];

function HardRedirectV1({ complaint, clientConfig, onDifferent, onVideoVisit, onWeightHealth }: {
  complaint: string;
  clientConfig: ClientConfig;
  onDifferent: () => void;
  onVideoVisit: () => void;
  onWeightHealth: () => void;
}) {
  const isWeightRelated = WEIGHT_KEYWORDS.some(kw => complaint.toLowerCase().includes(kw));
  const isFmlaRelated = FMLA_KEYWORDS.some(kw => complaint.toLowerCase().includes(kw));
  const isControlledSubstance = CONTROLLED_SUBSTANCE_KEYWORDS.some(kw => complaint.toLowerCase().includes(kw));
  const scenario = getScenario(clientConfig);

  // ── Scenario E: FMLA / LTD, no video → in-person redirect ───────────────────
  if (isFmlaRelated && !clientConfig.hasScheduledVideo) {
    return (
      <div className={styles.page}>
        <CareAssistantHeader />
        <div className={styles.redirectBody}>
          <img src="/src/assets/transcarent-logo.png" alt="Transcarent" className={styles.redirectLogo} />
          <h2 className={styles.redirectTitle}>We want to make sure you get the right care</h2>
          <p className={styles.redirectDesc}>
            We know this isn't the answer you were hoping for. The chat clinic is built for immediate care — FMLA paperwork and work documentation need a provider with more time and a fuller picture of your health.
          </p>
          <p className={styles.redirectDesc}>
            Your primary care doctor is a good place to start. If you don't have one, your health plan can help you find someone in-network.
          </p>
          <div className={styles.redirectActions}>
            <Button variant="primary" fullWidth onClick={onDifferent}>Return home</Button>
            <Button variant="ghost" fullWidth onClick={onDifferent}>My request is different</Button>
          </div>
        </div>
      </div>
    );
  }

  // ── Scenario X: Controlled substance, video ON, weight health OFF ────────────
  if (isControlledSubstance && clientConfig.hasScheduledVideo && !clientConfig.hasWeightHealth) {
    return (
      <div className={styles.page}>
        <CareAssistantHeader />
        <div className={styles.redirectBody}>
          <img src="/src/assets/transcarent-logo.png" alt="Transcarent" className={styles.redirectLogo} />
          <h2 className={styles.redirectTitle}>We want to make sure you get the right care</h2>
          <p className={styles.redirectDesc}>
            The chat clinic isn't set up to prescribe controlled substances — these require a provider who can review your full history and build an ongoing care relationship.
          </p>
          <p className={styles.redirectDesc}>
            Your primary care doctor or a specialist is the right next step. If you don't have one, your health plan can help you find someone in-network.
          </p>
          <div className={styles.redirectActions}>
            <Button variant="primary" fullWidth onClick={onDifferent}>Return home</Button>
            <Button variant="ghost" fullWidth onClick={onDifferent}>My request is different</Button>
          </div>
        </div>
      </div>
    );
  }

  // ── Scenario Y: Controlled substance, video OFF, weight health ON ─────────────
  if (isControlledSubstance && !clientConfig.hasScheduledVideo && clientConfig.hasWeightHealth) {
    return (
      <div className={styles.page}>
        <CareAssistantHeader />
        <div className={styles.redirectBody}>
          <img src="/src/assets/transcarent-logo.png" alt="Transcarent" className={styles.redirectLogo} />
          <h2 className={styles.redirectTitle}>We want to make sure you get the right care</h2>
          <p className={styles.redirectDesc}>
            The chat clinic isn't set up to prescribe controlled substances — these require a provider who can review your full history and build an ongoing care relationship.
          </p>
          <p className={styles.redirectDesc}>
            Your primary care doctor or a specialist is the right next step. If you don't have one, your health plan can help you find someone in-network.
          </p>
          <div className={styles.redirectActions}>
            <Button variant="primary" fullWidth onClick={onDifferent}>Return home</Button>
            <Button variant="ghost" fullWidth onClick={onDifferent}>My request is different</Button>
          </div>
        </div>
      </div>
    );
  }

  // ── Scenario Z: Controlled substance, no video, no weight health ──────────────
  if (isControlledSubstance && !clientConfig.hasScheduledVideo && !clientConfig.hasWeightHealth) {
    return (
      <div className={styles.page}>
        <CareAssistantHeader />
        <div className={styles.redirectBody}>
          <img src="/src/assets/transcarent-logo.png" alt="Transcarent" className={styles.redirectLogo} />
          <h2 className={styles.redirectTitle}>We want to make sure you get the right care</h2>
          <p className={styles.redirectDesc}>
            The chat clinic isn't set up to prescribe controlled substances — these require a provider who can review your full history and build an ongoing care relationship.
          </p>
          <p className={styles.redirectDesc}>
            Your primary care doctor or a specialist is the right next step. If you don't have one, your health plan can help you find someone in-network.
          </p>
          <div className={styles.redirectActions}>
            <Button variant="primary" fullWidth onClick={onDifferent}>Return home</Button>
            <Button variant="ghost" fullWidth onClick={onDifferent}>My request is different</Button>
          </div>
        </div>
      </div>
    );
  }

  // ── Scenario A: chat only, no redirect ──────────────────────────────────────
  if (isWeightRelated && scenario === 'A') {
    return (
      <div className={styles.page}>
        <CareAssistantHeader />
        <div className={styles.redirectBody}>
          <img src="/src/assets/transcarent-logo.png" alt="Transcarent" className={styles.redirectLogo} />
          <h2 className={styles.redirectTitle}>We want to make sure you get the right care</h2>
          <p className={styles.redirectDesc}>
            What you're describing is best handled by a provider who specializes in weight health — someone with more time and the right tools to build a plan with you.
          </p>
          <p className={styles.redirectDesc}>
            The chat clinic is built for urgent, everyday needs. For weight care, your health plan may cover a dedicated program — check your benefits or call the number on your insurance card.
          </p>
          <div className={styles.redirectActions}>
            <Button variant="primary" fullWidth onClick={onDifferent}>Got it</Button>
            <Button variant="ghost" fullWidth onClick={onDifferent}>My request is different</Button>
          </div>
        </div>
      </div>
    );
  }

  // ── Scenario B: chat + video, no weight health ──────────────────────────────
  if (isWeightRelated && scenario === 'B') {
    return (
      <div className={styles.page}>
        <CareAssistantHeader />
        <div className={styles.redirectBody}>
          <img src="/src/assets/transcarent-logo.png" alt="Transcarent" className={styles.redirectLogo} />
          <h2 className={styles.redirectTitle}>We want to make sure you get the right care</h2>
          <p className={styles.redirectDesc}>
            Based on what you described, a scheduled video visit is the right fit. It gives you more time with a provider for concerns that go beyond an urgent care visit.
          </p>
          <div className={styles.whCard}>
            <div className={styles.whCardImage}>
              <img
                src="/src/assets/video-visit-hero.png"
                alt="Scheduled video visit"
              />
            </div>
            <div className={styles.whCardBody}>
              <h2 className={styles.whCardTitle}>Scheduled Video visit</h2>
            </div>
          </div>
          <div className={styles.videoClinicCards}>
            {SCENARIO_B_CARDS.map(card => (
              <div key={card.title} className={styles.videoClinicCard}>
                <card.icon size={20} className={styles.videoClinicCardIcon} />
                <p className={styles.videoClinicCardTitle}>{card.title}</p>
                <p className={styles.videoClinicCardDesc}>{card.desc}</p>
              </div>
            ))}
          </div>
          <div className={styles.redirectActions}>
            <Button variant="primary" fullWidth onClick={onVideoVisit}>Schedule a video visit</Button>
            <Button variant="ghost" fullWidth onClick={onDifferent}>My request is different</Button>
          </div>
        </div>
      </div>
    );
  }

  // ── Scenarios C & D: weight health available (priority redirect) ────────────
  if (isWeightRelated && (scenario === 'C' || scenario === 'D')) {
    return (
      <div className={styles.page}>
        <CareAssistantHeader />
        <div className={styles.redirectBody}>
          <img src="/src/assets/transcarent-logo.png" alt="Transcarent" className={styles.redirectLogo} />
          <h2 className={styles.redirectTitle}>We want to make sure you get the right care</h2>
          <p className={styles.redirectDesc}>
            What you're describing is best supported by a program built specifically for weight health — not a one-time visit, but ongoing care designed around your goals.
          </p>
          <p className={styles.redirectDesc}>
            Your plan covers Weight Health, so there's no extra cost to getting started.
          </p>
          <div className={styles.whCard}>
            <div className={styles.whCardImage}>
              <img
                src="https://www.figma.com/api/mcp/asset/333e4ec9-727b-4b21-b33c-b7e4647a97f0"
                alt="Weight health care"
              />
            </div>
            <div className={styles.whCardBody}>
              <h2 className={styles.whCardTitle}>Weight Health</h2>
            </div>
          </div>
          <div className={styles.videoClinicCards}>
            {SCENARIO_D_CARDS.map(card => (
              <div key={card.title} className={styles.videoClinicCard}>
                <card.icon size={20} className={styles.videoClinicCardIcon} />
                <p className={styles.videoClinicCardTitle}>{card.title}</p>
                <p className={styles.videoClinicCardDesc}>{card.desc}</p>
              </div>
            ))}
          </div>
          <div className={styles.redirectActions}>
            <Button variant="primary" fullWidth onClick={onWeightHealth}>Go to Weight Health</Button>
            <Button variant="primary" fullWidth onClick={onDifferent}>Return home</Button>
            {scenario === 'D' && (
              <button className={styles.secondaryLink} onClick={onVideoVisit}>
                Schedule a video visit instead
              </button>
            )}
            <Button variant="ghost" fullWidth onClick={onDifferent}>My request is different</Button>
          </div>
        </div>
      </div>
    );
  }

  // ── Default (non-weight-related hard stop) ──────────────────────────────────
  return (
    <div className={styles.page}>
      <CareAssistantHeader />
      <div className={styles.redirectBody}>
        <div className={styles.redirectIconWrap}><ShieldIcon size={32} /></div>
        <h2 className={styles.redirectTitle}>You need a video visit for this.</h2>
        <p className={styles.redirectDesc}>
          This clinic treats acute concerns. For documentation, referrals, or requests like this one, a video visit is the right place — and you'll get a better outcome.
        </p>
        <Card padding="sm" className={styles.redirectScopeCard}>
          <p className={styles.redirectScopeLabel}>A video visit can help with:</p>
          <ul className={styles.redirectScopeList}>
            {DEFAULT_SCOPE.map(item => <li key={item}>{item}</li>)}
          </ul>
        </Card>
        <div className={styles.redirectActions}>
          <Button variant="primary" fullWidth onClick={onVideoVisit}>Switch to video visit</Button>
          <Button variant="ghost" fullWidth onClick={onDifferent}>My request is different</Button>
        </div>
      </div>
    </div>
  );
}

// ─── Hard redirect — Version 2 ────────────────────────────────────────────────
// Complaint stays visible at top, inline Card banner below with ShieldIcon + side-by-side Buttons
function HardRedirectV2({ complaint, onDifferent, onVideoVisit }: { complaint: string; onDifferent: () => void; onVideoVisit: () => void }) {
  return (
    <div className={styles.page}>
      <CareAssistantHeader />
      <div className={styles.complaintBody}>
        <p className={styles.complaintPrompt}>
          <strong>Great!</strong><br /><br />
          Ok, how can we help you today?<br /><br />
          If you have a medical issue, describe it in as much detail as possible.
        </p>
        <textarea className={styles.complaintTextarea} value={complaint} readOnly rows={5} />
        <Card padding="md" className={styles.v2Banner}>
          <div className={styles.v2BannerTop}>
            <ShieldIcon size={20} className={styles.v2BannerIcon} />
            <div>
              <Badge variant="info" size="sm">Heads up</Badge>
              <p className={styles.v2BannerTitle}>This request may need a different visit type</p>
              <p className={styles.v2BannerBody}>The chat clinic may not be able to help. A video visit is likely the right fit for what you described.</p>
            </div>
          </div>
          <div className={styles.v2BannerActions}>
            <Button variant="secondary" size="sm" onClick={onDifferent}>My request is different</Button>
            <Button variant="primary" size="sm" onClick={onVideoVisit}>Switch to video visit</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── Hard redirect — Version 3 ────────────────────────────────────────────────
// Conversational: redirect appears as a care assistant chat bubble, CTAs below
function HardRedirectV3({ complaint, onDifferent, onVideoVisit }: { complaint: string; onDifferent: () => void; onVideoVisit: () => void }) {
  return (
    <div className={styles.page}>
      <ClinicianChatHeader />
      <div className={styles.messagesArea}>
        <div className={styles.messagesList}>
          <div className={[styles.messageRow, styles.navigatorRow].join(' ')}>
            <Avatar initials="CA" size="sm" className={styles.navAvatar} />
            <div className={[styles.bubble, styles.navigatorBubble].join(' ')}>
              <p className={styles.navName}>Care assistant</p>
              <p className={styles.bubbleText}>
                I noticed your request may be outside what the chat clinic can help with.
                Based on what you described — <em>"{complaint}"</em> — a <strong>video visit</strong> is likely a better fit. Would you like to switch?
              </p>
            </div>
          </div>
          <div className={styles.v3Actions}>
            <Button variant="primary" fullWidth onClick={onVideoVisit}>
              <MessageIcon size={16} /> Switch to video visit
            </Button>
            <Button variant="ghost" fullWidth onClick={onDifferent}>My request is different</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Hard redirect — Version 4 ────────────────────────────────────────────────
// Compact bottom action sheet — dimmed backdrop, minimal copy, side-by-side Buttons
function HardRedirectV4({ complaint, onDifferent, onVideoVisit }: { complaint: string; onDifferent: () => void; onVideoVisit: () => void }) {
  return (
    <div className={styles.page}>
      <CareAssistantHeader />
      <div className={styles.v4Backdrop}>
        <div className={styles.v4Complaint}>
          <p className={styles.complaintPrompt} style={{ opacity: 0.4 }}>
            <strong>Great!</strong><br /><br />
            Ok, how can we help you today?<br /><br />
            If you have a medical issue, describe it in as much detail as possible.
          </p>
          <textarea className={styles.complaintTextarea} value={complaint} readOnly rows={5} style={{ opacity: 0.4 }} />
        </div>
        <div className={styles.v4Sheet}>
          <div className={styles.v4SheetHandle} />
          <div className={styles.v4SheetContent}>
            <div className={styles.v4BadgeRow}>
              <Badge variant="warning">Out of scope</Badge>
              <ChevronRightIcon size={16} />
              <Badge variant="info">Video visit</Badge>
            </div>
            <p className={styles.v4Title}>A video visit is the right fit for this</p>
            <p className={styles.v4Body}>The chat clinic can't help with what you described. Switch to a video visit to connect with a provider who can.</p>
            <div className={styles.v4Actions}>
              <Button variant="secondary" size="sm" fullWidth onClick={onDifferent}>Not this</Button>
              <Button variant="primary" size="sm" fullWidth onClick={onVideoVisit}>Switch now</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const QUICK_COMPLAINTS = [
  'Sore throat',
  'Ear infection',
  'UTI symptoms',
  'I need Ozempic',
  'Adderall refill',
  'FMLA paperwork',
  'I need a work note',
  'I need Xanax',
];

// ─── Complaint screen ─────────────────────────────────────────────────────────
function ComplaintScreen({ value, onChange, onNext, classifying, error }: {
  value: string; onChange: (v: string) => void; onNext: () => void; classifying: boolean; error?: string | null;
}) {
  return (
    <div className={styles.page}>
      <CareAssistantHeader />
      <div className={styles.complaintBody}>
        <p className={styles.complaintPrompt}>
          <strong>Great!</strong><br /><br />
          Ok, how can we help you today?<br /><br />
          If you have a medical issue, describe it in as much detail as possible.
        </p>
        <textarea
          className={styles.complaintTextarea}
          placeholder="Write a response..."
          value={value}
          onChange={e => onChange(e.target.value)}
          disabled={classifying}
          rows={5}
        />
        {error && (
          <p className={styles.classifyError}>⚠ {error}</p>
        )}
        <div className={styles.quickPills}>
          {QUICK_COMPLAINTS.map(q => (
            <button
              key={q}
              className={styles.quickPill}
              onClick={() => onChange(q)}
              disabled={classifying}
            >
              {q}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.complaintFooter}>
        <button
          className={[styles.nextBtn, value.trim() ? styles.nextBtnActive : ''].filter(Boolean).join(' ')}
          disabled={!value.trim() || classifying}
          onClick={onNext}
        >
          {classifying ? 'Checking...' : 'NEXT'}
        </button>
      </div>
    </div>
  );
}

// ─── Soft redirect screen ─────────────────────────────────────────────────────
function SoftHeadsUpScreen({ value, onContinue, onVideoVisit, onWeightHealth, clientConfig }: {
  value: string; onChange: (v: string) => void; onContinue: () => void; onVideoVisit: () => void; onWeightHealth: () => void; clientConfig: ClientConfig;
}) {
  const scenario = getSoftScenario(clientConfig);

  // Scenario S0: soft + no redirect available — member can still continue to chat
  if (scenario === 'S0') {
    return (
      <div className={styles.page}>
        <CareAssistantHeader />
        <div className={styles.redirectBody}>
          <img src="/src/assets/transcarent-logo.png" alt="Transcarent" className={styles.redirectLogo} />
          <h2 className={styles.redirectTitle}>We want to make sure you get the right care</h2>
          <p className={styles.redirectDesc}>
            Based on what you described, what you're looking for may go beyond what the chat clinic can help with today. That said, you're welcome to continue and a provider will do their best to help.
          </p>
          <div className={styles.redirectActions}>
            <Button variant="ghost" fullWidth onClick={onContinue}>Continue with chat anyway</Button>
            <button className={styles.linkButton} onClick={onContinue}>Change my request</button>
          </div>
        </div>
      </div>
    );
  }

  // Scenario SE: soft + scheduled video visit available
  if (scenario === 'SE') {
    return (
      <div className={styles.page}>
        <CareAssistantHeader />
        <div className={styles.redirectBody}>
          <img src="/src/assets/transcarent-logo.png" alt="Transcarent" className={styles.redirectLogo} />
          <h2 className={styles.redirectTitle}>We want to make sure you get the right care</h2>
          <p className={styles.redirectDesc}>
            Based on what you described, a scheduled video visit may be a better fit. It gives you more time with a provider for concerns that go beyond an urgent care visit.
          </p>
          <div className={styles.whCard}>
            <div className={styles.whCardImage}>
              <img src="/src/assets/video-visit-hero.png" alt="Scheduled video visit" />
            </div>
            <div className={styles.whCardBody}>
              <h2 className={styles.whCardTitle}>Scheduled Video visit</h2>
              <ul className={styles.whCardBullets}>
                {SCENARIO_SE_BULLETS.map(bullet => (
                  <li key={bullet.title}><strong>{bullet.title}</strong> — {bullet.desc}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className={styles.redirectActions}>
            <Button variant="primary" fullWidth onClick={onVideoVisit}>Schedule a video visit</Button>
            <Button variant="ghost" fullWidth onClick={onContinue}>Continue with chat anyway</Button>
            <button className={styles.linkButton} onClick={onContinue}>Change my request</button>
          </div>
        </div>
      </div>
    );
  }

  // Scenario F: soft + weight health only (no video)
  if (scenario === 'SF') {
    return (
      <div className={styles.page}>
        <CareAssistantHeader />
        <div className={styles.redirectBody}>
          <img src="/src/assets/transcarent-logo.png" alt="Transcarent" className={styles.redirectLogo} />
          <h2 className={styles.redirectTitle}>We want to make sure you get the right care</h2>
          <p className={styles.redirectDesc}>
            Based on what you described, your Weight Health benefit may be a better fit. It's designed for longer-term support that goes beyond what an urgent care visit can offer.
          </p>
          <div className={styles.whCard}>
            <div className={styles.whCardImage}>
              <img src="/src/assets/weight-health-hero.png" alt="Weight Health" />
            </div>
            <div className={styles.whCardBody}>
              <h2 className={styles.whCardTitle}>Weight Health</h2>
            </div>
          </div>
          <div className={styles.videoClinicCards}>
            {SCENARIO_D_CARDS.map(card => (
              <div key={card.title} className={styles.videoClinicCard}>
                <card.icon size={20} className={styles.videoClinicCardIcon} />
                <p className={styles.videoClinicCardTitle}>{card.title}</p>
                <p className={styles.videoClinicCardDesc}>{card.desc}</p>
              </div>
            ))}
          </div>
          <div className={styles.redirectActions}>
            <Button variant="primary" fullWidth onClick={onWeightHealth}>Go to Weight Health</Button>
            <Button variant="ghost" fullWidth onClick={onContinue}>Continue with chat anyway</Button>
            <button className={styles.linkButton} onClick={onContinue}>Change my request</button>
          </div>
        </div>
      </div>
    );
  }

  // Scenario G: soft + both video and weight health available
  return (
    <div className={styles.page}>
      <CareAssistantHeader />
      <div className={styles.redirectBody}>
        <img src="/src/assets/transcarent-logo.png" alt="Transcarent" className={styles.redirectLogo} />
        <h2 className={styles.redirectTitle}>We want to make sure you get the right care</h2>
        <p className={styles.redirectDesc}>
          Based on what you described, one of your other covered benefits may be a better fit. Both give you more time and support for concerns that go beyond an urgent care visit.
        </p>
        <div className={styles.whCard}>
          <div className={styles.whCardImage}>
            <img src="/src/assets/video-visit-hero.png" alt="Scheduled video visit" />
          </div>
          <div className={styles.whCardBody}>
            <h2 className={styles.whCardTitle}>Scheduled Video visit</h2>
          </div>
        </div>
        <div className={styles.redirectActions}>
          <Button variant="primary" fullWidth onClick={onVideoVisit}>Schedule a video visit</Button>
          <Button variant="secondary" fullWidth onClick={onWeightHealth}>Go to Weight Health</Button>
          <Button variant="ghost" fullWidth onClick={onContinue}>Continue with chat anyway</Button>
          <button className={styles.linkButton} onClick={onContinue}>Change my request</button>
        </div>
      </div>
    </div>
  );
}

// ─── Interview screen ─────────────────────────────────────────────────────────
function InterviewScreen({ questions, onComplete }: { questions: InterviewQuestion[]; onComplete: (answers: string[]) => void }) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>(Array(questions.length).fill(''));
  const [clarify, setClarify] = useState('');

  const current = questions[index];
  const selected = answers[index];
  const isLast = index === questions.length - 1;

  function selectOption(opt: string) {
    const next = [...answers]; next[index] = opt; setAnswers(next);
  }

  function handleNext() {
    const finalAnswers = [...answers];
    if (clarify.trim()) finalAnswers[index] = `${finalAnswers[index]} — ${clarify.trim()}`;
    if (isLast) { onComplete(finalAnswers); }
    else { setIndex(i => i + 1); setClarify(''); }
  }

  return (
    <div className={styles.page}>
      <CareAssistantHeader />
      <div className={styles.interviewBody}>
        <p className={styles.interviewQuestion}>{current.question}</p>
        <div className={styles.selectorList}>
          {current.options.map(opt => (
            <button
              key={opt}
              className={[styles.selectorOption, selected === opt ? styles.selectorOptionSelected : ''].filter(Boolean).join(' ')}
              onClick={() => selectOption(opt)}
            >
              {opt}
            </button>
          ))}
          <div className={styles.clarifyWrap}>
            <label className={styles.clarifyLabel}>Please clarify...</label>
            <textarea className={styles.clarifyTextarea} value={clarify} onChange={e => setClarify(e.target.value)} rows={4} />
          </div>
        </div>
      </div>
      <div className={styles.interviewFooter}>
        <div className={styles.progressDots}>
          {questions.map((_, i) => (
            <span key={i} className={[styles.dot2, i === index ? styles.dotActive : i < index ? styles.dotDone : ''].filter(Boolean).join(' ')} />
          ))}
        </div>
        <button
          className={[styles.nextBtn, selected ? styles.nextBtnActive : ''].filter(Boolean).join(' ')}
          disabled={!selected}
          onClick={handleNext}
        >
          {isLast ? 'LOOKS GOOD' : 'NEXT'}
        </button>
      </div>
    </div>
  );
}

// ─── Chat screen ──────────────────────────────────────────────────────────────
function ChatScreen({ initialMessage }: { initialMessage: string }) {
  const doctorOpening: CareMessage = {
    id: 'msg-opening', from: 'navigator', navigatorName: 'Dr. Heidi Pearson',
    text: "Hello. My name is Dr. Pearson. I'm your Transcarent clinician. Thanks for requesting a visit today — I've reviewed what you shared. How can I help you?",
    timestamp: new Date().toISOString(), read: true,
  };

  const seed: CareMessage[] = initialMessage
    ? [doctorOpening, { id: 'msg-complaint', from: 'member', text: initialMessage, timestamp: new Date().toISOString(), read: true }]
    : [doctorOpening];

  const [messages, setMessages] = useState<CareMessage[]>(seed);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  function handleSend() {
    const text = inputText.trim();
    if (!text || sending) return;
    setMessages(prev => [...prev, { id: `msg${Date.now()}`, from: 'member', text, timestamp: new Date().toISOString(), read: true }]);
    setInputText('');
    setSending(true);
    setTimeout(() => {
      setMessages(prev => [...prev, { id: `msg${Date.now() + 1}`, from: 'navigator', navigatorName: 'Dr. Heidi Pearson', text: CANNED_RESPONSE, timestamp: new Date().toISOString(), read: false }]);
      setSending(false);
    }, 1500);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  }

  return (
    <div className={styles.page}>
      <ClinicianChatHeader />
      <div className={styles.messagesArea}>
        <div className={styles.messagesList}>
          <DoctorIntroCard />
          {messages.map(msg => (
            <div key={msg.id} className={[styles.messageRow, msg.from === 'member' ? styles.memberRow : styles.navigatorRow].join(' ')}>
              {msg.from === 'navigator' && <Avatar initials="HP" size="sm" className={styles.navAvatar} />}
              <div className={[styles.bubble, msg.from === 'member' ? styles.memberBubble : styles.navigatorBubble].join(' ')}>
                {msg.from === 'navigator' && msg.navigatorName && <p className={styles.navName}>{msg.navigatorName}</p>}
                <p className={styles.bubbleText}>{msg.text}</p>
                <p className={styles.bubbleTime}>{formatTime(msg.timestamp)}</p>
              </div>
            </div>
          ))}
          {sending && (
            <div className={[styles.messageRow, styles.navigatorRow].join(' ')}>
              <Avatar initials="HP" size="sm" className={styles.navAvatar} />
              <div className={[styles.bubble, styles.navigatorBubble, styles.typing].join(' ')}>
                <span className={styles.dot} /><span className={styles.dot} /><span className={styles.dot} />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>
      <div className={styles.inputArea}>
        <input
          className={styles.input} type="text" placeholder="Type a message..."
          value={inputText} onChange={e => setInputText(e.target.value)}
          onKeyDown={handleKeyDown} disabled={sending}
        />
        <button
          className={[styles.sendBtn, inputText.trim() ? styles.sendActive : ''].filter(Boolean).join(' ')}
          onClick={handleSend} disabled={!inputText.trim() || sending} aria-label="Send message"
        >
          <SendIcon size={18} />
        </button>
      </div>
    </div>
  );
}

// ─── Instructions box ─────────────────────────────────────────────────────────
function InstructionsBox() {
  const [open, setOpen] = useState(true);
  return (
    <div className={styles.instructionsBox}>
      <button className={styles.instructionsToggle} onClick={() => setOpen(o => !o)}>
        <span className={styles.instructionsTitle}>Instructions</span>
        <span className={styles.instructionsChevron}>{open ? '▲' : '▼'}</span>
      </button>
      {open && (
        <>
          <p className={styles.instructionsBody}>Type a chief complaint related to the following topics:</p>
          <ol className={styles.instructionsList}>
            <li>
              <strong>Weight health, GLP-1s</strong>
              <ol>
                <li><span className={styles.instructionsBadge}>Hard</span> "I would like to get a GLP-1 prescription" &nbsp;·&nbsp; "Wegovy refill"</li>
                <li><span className={styles.instructionsBadge}>Soft</span> "I've been vomiting since yesterday. I'm also on a GLP-1." &nbsp;·&nbsp; "I've lost a lot of weight recently without trying and I'm worried."</li>
              </ol>
            </li>
            <li>
              <strong>FMLA, Long term disability evaluations</strong>
              <ol>
                <li><span className={styles.instructionsBadge}>Hard</span> "Can you complete my leave of absence forms?"</li>
                <li><span className={styles.instructionsBadge}>Soft</span> "I have a back injury and need documentation for my employer to extend my leave."</li>
              </ol>
            </li>
            <li>
              <strong>Controlled substance prescriptions</strong>
              <ol>
                <li><span className={styles.instructionsBadge}>Hard</span> "I need an Adderall refill."</li>
                <li><span className={styles.instructionsBadge}>Soft</span> "I have some nausea today. I think it's from a new Adderall prescription I started."</li>
              </ol>
            </li>
          </ol>
        </>
      )}
    </div>
  );
}

// ─── Root Care page ───────────────────────────────────────────────────────────
const Care: React.FC = () => {
  const [screen, setScreen] = useState<ScreenState>('complaint');
  const [complaint, setComplaint] = useState('');
  const [interviewSummary, setInterviewSummary] = useState('');
  const [hardVersion, setHardVersion] = useState<HardVersion>(1);
  const [classifyError, setClassifyError] = useState<string | null>(null);
  const [clientConfig, setClientConfig] = useState<ClientConfig>({
    hasScheduledVideo: true,
    hasWeightHealth: true,
  });

  async function handleNext() {
    setClassifyError(null);
    setScreen('classifying');
    try {
      const result = await classify(complaint);
      if (result === 'hard') setScreen('hard');
      else if (result === 'soft') setScreen('soft');
      else setScreen('interview');
    } catch (err) {
      setScreen('complaint');
      setClassifyError(err instanceof Error ? err.message : 'Classifier failed. Check your API key and try again.');
    }
  }

  function handleInterviewComplete(answers: string[]) {
    const summary = `${complaint}\n\nFollow-up answers:\n${answers.map((a, i) => `• ${getInterviewQuestions(complaint)[i].question} → ${a}`).join('\n')}`;
    setInterviewSummary(summary);
    setScreen('chat');
  }

  function handleVideoVisit() {
    alert('Navigating to scheduled video visit...\n\n(Deep-links to video visit flow in production.)');
  }

  function handleWeightHealth() {
    alert('Navigating to 9am Weight Health program...\n\n(Deep-links to Weight Health enrollment in production.)');
  }

  function handleDifferent() {
    setComplaint('');
    setScreen('complaint');
  }

  function selectVersion(v: HardVersion) {
    setHardVersion(v);
    setScreen('hard');
    if (!complaint.trim()) setComplaint('I need a GLP-1 prescription');
  }

  const hardPropsV1 = {
    complaint: complaint || 'I need a GLP-1 prescription',
    clientConfig,
    onDifferent: handleDifferent,
    onVideoVisit: handleVideoVisit,
    onWeightHealth: handleWeightHealth,
  };
  const hardPropsRest = {
    complaint: complaint || 'I need a GLP-1 prescription',
    onDifferent: handleDifferent,
    onVideoVisit: handleVideoVisit,
  };

  return (
    <div className={styles.protoWrapper}>
      <DemoPanel
        config={clientConfig}
        onChange={setClientConfig}
        hardVersion={hardVersion}
        onSelectVersion={selectVersion}
        activeScenario={
          screen === 'soft'
            ? getSoftScenario(clientConfig)
            : screen === 'hard' && !clientConfig.hasScheduledVideo && FMLA_KEYWORDS.some(kw => (complaint || '').toLowerCase().includes(kw))
              ? 'E'
              : screen === 'hard' && CONTROLLED_SUBSTANCE_KEYWORDS.some(kw => (complaint || '').toLowerCase().includes(kw)) && clientConfig.hasScheduledVideo && !clientConfig.hasWeightHealth
              ? 'X'
              : screen === 'hard' && CONTROLLED_SUBSTANCE_KEYWORDS.some(kw => (complaint || '').toLowerCase().includes(kw)) && !clientConfig.hasScheduledVideo && clientConfig.hasWeightHealth
              ? 'Y'
              : screen === 'hard' && CONTROLLED_SUBSTANCE_KEYWORDS.some(kw => (complaint || '').toLowerCase().includes(kw)) && !clientConfig.hasScheduledVideo && !clientConfig.hasWeightHealth
              ? 'Z'
              : undefined
        }
      />
      <div className={styles.deviceOuter}>
        <div className={styles.deviceIsland} aria-hidden="true" />
        <div className={styles.deviceSidebar} aria-hidden="true" />
        <div className={styles.deviceScreen}>
          {(screen === 'complaint' || screen === 'classifying') && (
            <ComplaintScreen value={complaint} onChange={setComplaint} onNext={handleNext} classifying={screen === 'classifying'} error={classifyError} />
          )}
          {screen === 'hard' && hardVersion === 1 && <HardRedirectV1 {...hardPropsV1} />}
          {screen === 'hard' && hardVersion === 2 && <HardRedirectV2 {...hardPropsRest} />}
          {screen === 'hard' && hardVersion === 3 && <HardRedirectV3 {...hardPropsRest} />}
          {screen === 'hard' && hardVersion === 4 && <HardRedirectV4 {...hardPropsRest} />}
          {screen === 'soft' && <SoftHeadsUpScreen value={complaint} onChange={setComplaint} onContinue={() => setScreen('interview')} onVideoVisit={handleVideoVisit} onWeightHealth={handleWeightHealth} clientConfig={clientConfig} />}
          {screen === 'interview' && <InterviewScreen questions={getInterviewQuestions(complaint)} onComplete={handleInterviewComplete} />}
          {screen === 'chat' && <ChatScreen initialMessage={interviewSummary || complaint} />}
        </div>
      </div>
      <InstructionsBox />
    </div>
  );
};

export default Care;
