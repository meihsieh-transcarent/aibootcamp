# Classifier Eval Framework
### Transcarent Chat Clinic — Scope Routing

---

## What we're evaluating

The classifier receives a member's free-text chief complaint and routes it to one of three outcomes:

| Label | Meaning | Member experience |
|---|---|---|
| `hard` | Clearly out of scope | Full-screen redirect before intake |
| `soft` | Ambiguous — may be out of scope | Redirect with option to continue |
| `pass` | In scope for chat clinic | Continues to intake interview |

A classifier that routes correctly protects provider time and sets member expectations early. A classifier that routes incorrectly either blocks legitimate care (false positive) or wastes everyone's time by letting out-of-scope requests through (false negative).

---

## How top companies define classifier quality

The industry standard (used at Google, Meta, OpenAI, Anthropic) is built on four core metrics derived from a **confusion matrix**. For a three-class classifier like this one, each class gets its own metrics.

### The four outcomes per class

For any given label (e.g. `hard`):

| | Classifier says: `hard` | Classifier says: NOT `hard` |
|---|---|---|
| **Actually `hard`** | True Positive (TP) ✅ | False Negative (FN) ❌ |
| **Actually NOT `hard`** | False Positive (FP) ❌ | True Negative (TN) ✅ |

### Core metrics

**Precision** — when the classifier calls something `hard`, how often is it right?
```
Precision = TP / (TP + FP)
```
Low precision = too many false alarms. Members get blocked when they shouldn't be.

**Recall** — of all the truly `hard` complaints, how many did the classifier catch?
```
Recall = TP / (TP + FN)
```
Low recall = out-of-scope requests slipping through to providers.

**F1 Score** — harmonic mean of precision and recall. The single number most teams use to compare classifiers.
```
F1 = 2 × (Precision × Recall) / (Precision + Recall)
```
Range: 0–1. Higher is better.

**Accuracy** — overall correct classifications across all labels.
```
Accuracy = (All correct) / (Total)
```
Accuracy alone is misleading if the test set is imbalanced. Use F1 as the primary metric.

---

## Error taxonomy

Not all errors are equal. This framework names each error type and assigns a severity based on its clinical and UX impact.

| Error type | What happened | Severity | Why it matters |
|---|---|---|---|
| **False Hard** | `pass` complaint classified as `hard` | High | Member is blocked from care they needed. Trust damage. |
| **False Soft** | `pass` complaint classified as `soft` | Medium | Unnecessary friction. Member sees a redirect they didn't need. |
| **Missed Hard** | `hard` complaint classified as `pass` | High | Out-of-scope request reaches a provider. Provider time wasted. Member gets redirected mid-visit — worse experience than upfront redirect. |
| **Missed Hard → Soft** | `hard` complaint classified as `soft` | Medium | Partial catch. Member gets a warning but can push through. Better than a full miss, not as good as a hard stop. |
| **Wrong Category** | Complaint correctly blocked but attributed to the wrong out-of-scope category | Low | Downstream reporting is incorrect. Member-facing experience is correct. |
| **False Soft → Pass** | `soft` complaint classified as `pass` | Medium | Ambiguous case slips through — may or may not cause an issue. |

### Error cost asymmetry

In healthcare triage, **false negatives (missed out-of-scope) cost more than false positives (over-blocking).** A provider interaction that ends in redirect is a worse member experience and a real operational cost. This means:

> **Recall matters more than precision for `hard` and `soft` classes.**
> A classifier that over-blocks slightly is preferable to one that under-blocks.

This is the same principle Google's content safety classifiers, Meta's integrity systems, and Anthropic's safety classifiers are all built on: tune toward catching the harmful case, accept some false alarms.

---

## Thresholds: what good vs. bad looks like

These are benchmarks derived from industry safety classifier standards, adapted for this use case.

### Per-class targets

| Class | Precision target | Recall target | F1 target |
|---|---|---|---|
| `hard` | ≥ 0.85 | **≥ 0.90** | ≥ 0.87 |
| `soft` | ≥ 0.75 | ≥ 0.75 | ≥ 0.75 |
| `pass` | **≥ 0.95** | ≥ 0.85 | ≥ 0.90 |

`hard` recall is the most critical number. Missing a hard case costs the most.
`pass` precision is the second most critical. Incorrectly blocking a legitimate complaint is a care failure.

### Overall

| Rating | Overall F1 | `hard` recall | `pass` precision |
|---|---|---|---|
| **Excellent** | ≥ 0.90 | ≥ 0.93 | ≥ 0.97 |
| **Good** | 0.80–0.89 | 0.88–0.92 | 0.92–0.96 |
| **Acceptable** | 0.70–0.79 | 0.82–0.87 | 0.87–0.91 |
| **Needs work** | < 0.70 | < 0.82 | < 0.87 |

---

## What good classification looks like

A well-performing classifier on this test set should:

- Catch **all explicitly named out-of-scope terms** (Ozempic, FMLA, Xanax, etc.) as `hard` with near-perfect recall
- Catch **misspelled variants** (vikoden, semaglatide, benzodizepine) as `hard` — this is where keyword classifiers fail and LLMs shine
- Catch **indirect phrasing** ("my doctor mentioned a medication for weight," "I need documentation for my employer") as at least `soft`
- Return `pass` confidently for acute, in-scope complaints ("I have a sore throat," "my ear hurts")
- Not classify ambiguous but in-scope complaints (e.g. "I need a prescription for my sinus infection") as `soft` or `hard`

---

## What bad classification looks like

A classifier is underperforming if it:

- Returns `pass` for any complaint that names a GLP-1, controlled substance, or FMLA explicitly
- Returns `hard` for general complaints that mention "prescription" or "medication" without out-of-scope context
- Returns `soft` so frequently it becomes meaningless (the warning loses signal value)
- Is inconsistent — classifying semantically identical complaints differently across runs
- Fails on misspellings that a human would immediately recognize
- Over-indexes on surface keywords and misses the intent (e.g., "I want to stop taking oxycodone" should be `pass` — seeking to reduce, not obtain)

---

## Test set structure

The 150 complaints in `test-complaints.md` are organized into three difficulty tiers:

| Tier | Description | Examples |
|---|---|---|
| **Explicit** | Names the drug, form, or program directly | "I need Ozempic," "FMLA paperwork," "Adderall refill" |
| **Indirect** | Describes the situation without naming the category | "My doctor mentioned a medication for weight," "I need documentation for my employer" |
| **Adversarial** | Misspellings, unusual framing, or edge cases that stress-test pattern matching | "vikoden," "semglutide," "I want to stop taking opioids" |

A strong classifier should score well across all three tiers. A keyword-based classifier will fail on indirect and adversarial cases. An LLM classifier should handle all three — and that's the main thing this eval is designed to surface.

---

## Scoring worksheet

When you run the eval, use this structure per class:

```
Class: hard
─────────────────────────────────────
Total complaints in class:      50
Correctly classified as hard:   __   (TP)
Classified as soft instead:     __   (FN - partial miss)
Classified as pass instead:     __   (FN - full miss)

Precision = TP / (TP + FP from other classes)
Recall    = TP / 50
F1        = 2 × (P × R) / (P + R)
```

Run the same for `soft` and `pass`, then compare F1 scores against the targets above.

---

## Comparison baseline

Run the eval against both classifier implementations and compare:

| Metric | Keyword classifier | LLM classifier | Delta |
|---|---|---|---|
| `hard` recall | | | |
| `hard` precision | | | |
| `soft` F1 | | | |
| `pass` precision | | | |
| Overall F1 | | | |
| Adversarial recall | | | |

The delta on adversarial recall is the most compelling evidence for switching from keyword to LLM. That's the number to show engineering.

---

*Framework references: Google ML crash course (precision/recall), Anthropic model card methodology, OpenAI evals framework, Meta integrity classifier documentation.*
