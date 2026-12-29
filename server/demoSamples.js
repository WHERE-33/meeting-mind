export const DEMO_SAMPLES = [
  {
    id: 'sample-product-sync',
    label: 'Startup Product Sync',
    category: 'Product & Engineering',
    title: 'Q1 Product Roadmap & Mobile Launch Sync',
    date: new Date().toISOString().slice(0, 10),
    participants: ['Maya Lin', 'Devon Brooks', 'Priya Patel', 'Carlos Vega'],
    transcript: `Maya Lin: Thanks everyone for joining our Q1 roadmap sync. First topic is the mobile web responsiveness release and onboarding funnel improvements.
Devon Brooks: The new responsive dashboard layout passed QA on iOS Safari and Android Chrome yesterday. Latency on the summary endpoint dropped from 1.8 seconds to 420ms after adding response streaming.
Priya Patel: That's great news. On the user research side, 7 out of 10 beta users asked for one-click PDF export and a clearer way to see unassigned tasks separately from their own tasks.
Maya Lin: Let's make sure we prioritize that. We agreed to ship the PDF export and unassigned tasks section in this Friday's v1.4 release.
Carlos Vega: Sounds good. I will implement the PDF report exporter by Thursday afternoon so Priya can verify the formatting.
Maya Lin: Also, we decided to delay the Slack integration until February so the team stays focused on core transcript accuracy.
Devon Brooks: Priya, can you send the updated beta feedback spreadsheet to the product channel by tomorrow at 3pm?
Priya Patel: Yes, I will share the updated beta feedback sheet tomorrow before 3pm.
Carlos Vega: One thing we still need to address: we need to update our privacy policy banner before opening public signups, though nobody has confirmed with legal yet.
Maya Lin: Good catch. Open question: do we need SOC 2 Type I documentation ready before the enterprise pilot starts, or is a security questionnaire sufficient?
Devon Brooks: Also, should we offer a 14-day trial or a permanent free tier of 5 meetings per month? We haven't finalized pricing yet.
Maya Lin: Let's revisit both pricing and legal compliance on Monday's leadership call. Devon, please benchmark competitor upload file limits before next Wednesday.`,
  },
  {
    id: 'sample-research-lab',
    label: 'Research Lab Weekly',
    category: 'Academic & R&D',
    title: 'NLP Evaluation & Benchmark Paper Review',
    date: new Date(Date.now() - 86400000).toISOString().slice(0, 10),
    participants: ['Dr. Elena Rostova', 'Liam OConnor', 'Sofia Chen'],
    transcript: `Dr. Elena Rostova: Let's review the experimental results for our meeting summarization benchmark paper before the ACL submission deadline.
Liam OConnor: I ran the hallucination audit across 200 transcripts. Grounded prompting reduced fabricated action item assignees from 14% down to 1.5%.
Sofia Chen: The human evaluation scores from our three annotators show strong inter-annotator agreement, Cohen's kappa is 0.84 on decision extraction.
Dr. Elena Rostova: Excellent. We decided to use the grounded JSON schema as our primary baseline in Section 4 and move the ablation tables to the appendix to fit the 8-page limit.
Sofia Chen: I will regenerate the precision-recall figures at 300 DPI by December 18.
Liam OConnor: I will clean up the anonymized dataset repository and draft the ethics statement by Friday.
Dr. Elena Rostova: We also need to proofread all citations in BibTeX format before submission, though we haven't assigned who will own that yet.
Sofia Chen: Open question: are we releasing the evaluation scripts under Apache 2.0 or MIT license?
Liam OConnor: Another unresolved topic is whether the university IRB requires an addendum for the newly added synthetic transcripts.
Dr. Elena Rostova: Let's check with the department ethics coordinator tomorrow morning and finalize the license on Thursday.`,
  },
  {
    id: 'sample-client-onboarding',
    label: 'Client Onboarding Call',
    category: 'Customer Success',
    title: 'Northstar Health Enterprise Onboarding Kickoff',
    date: new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10),
    participants: ['Hannah Kim', 'Jordan Ellis', 'Rachel Meyer'],
    transcript: `Hannah Kim: Welcome to the kickoff call for Northstar Health. Today we want to align on rollout milestones, SSO configuration, and team training.
Rachel Meyer: Thanks Hannah. On our side, we have 45 clinical ops managers who need access in Wave 1 starting January 12.
Jordan Ellis: We reviewed your Okta requirements and confirmed that SAML 2.0 SSO will be enabled on your staging tenant first.
Hannah Kim: We agreed to run Wave 1 in staging for one week before promoting to production on January 19.
Jordan Ellis: I will send the SAML metadata XML and setup guide to Rachel by end of day tomorrow.
Rachel Meyer: I will circulate the Wave 1 user roster CSV to Hannah by next Tuesday.
Hannah Kim: We should also schedule a 45-minute live training workshop for the clinical ops leads, though we don't have a specific date locked yet.
Rachel Meyer: One unresolved question: will audit logs export directly into our Splunk SIEM, or do we need to pull them via the REST API?
Jordan Ellis: Let me verify the Splunk connector timeline with engineering. Also, we still need clarity on Northstar's data retention window—whether 90 days or 365 days is preferred.`,
  },
];
