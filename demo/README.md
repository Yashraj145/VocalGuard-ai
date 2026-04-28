# Demo Assets

This directory contains fallback assets for live demonstrations.

## Rainbow Passage (Standard Clinical Phonetics Text)

Record yourself reading this passage and save as `sample_recording.wav`:

> "When the sunlight strikes raindrops in the air, they act as a prism and form a rainbow.
> The rainbow is a division of white light into many beautiful colors."

## Demo Script

| Screen | What to say |
|--------|-------------|
| Landing | *"VocalGuard turns 15 seconds of speech into a health risk assessment — and then proves that assessment was fair."* |
| Recording | *"I'm recording now. Notice it's validating audio quality in real time — clinical-grade SNR check."* |
| Results — counterfactual table | *"Before we even look at the risk score — here's the bias test. The model scored this voice at 0.71. We then digitally altered the pitch and tempo to simulate different demographics. The score barely moved. That's what a fair model looks like."* |
| Results — XAI panel | *"Every feature driving this prediction is a pathology marker — jitter, shimmer, pause frequency. Not pitch, not accent. The model is making a medical judgment, not a demographic one."* |
| Results — fairness certificate | *"Every prediction generates a signed fairness certificate. This is what healthcare AI compliance evidence looks like."* |
| Monitoring dashboard | *"And we don't just check fairness once. We watch for bias drift continuously. This line must stay below the threshold. If it doesn't, the system alerts us and queues a retraining run."* |
| Closing | *"VocalGuard doesn't just predict health risk. It proves the prediction was fair."* |

## Judge Q&A Prep

**Q: "How do you know your fairness metrics are statistically valid?"**
A: *"Great question — we're transparent about this. Our v1.0 metrics are a proof-of-concept framework on a stratified test split. We've documented in the README that production requires 500+ samples per demographic group. The architecture is validated; the data scale is our next milestone."*

**Q: "What's the difference between your fairness score and just accuracy?"**
A: *"Accuracy tells you how often the model is right overall. Fairness tells you whether it's equally right for everyone. A model can be 90% accurate but 60% accurate for elderly patients. Our fairness score catches that gap. Accuracy hides it."*

**Q: "Why not just use a bigger, more diverse dataset?"**
A: *"That's the right long-term answer and it's in our roadmap. But better data alone doesn't solve bias — it reduces it. You still need the runtime monitoring layer we've built, because bias can emerge from distribution shift in the real world even after a clean training run."*

**Q: "Why Gemini and not GPT-4?"**
A: *"This is a Google-tech hackathon — Gemini was the natural fit. The integration pattern is model-agnostic; we could swap the LLM layer without touching the fairness engine."*
