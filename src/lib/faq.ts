export type Faq = { question: string; answer: string; group: 'customers' | 'providers' | 'payments' };

export const FAQS: Faq[] = [
  {
    group: 'customers',
    question: 'How quickly can someone come out?',
    answer:
      'Most providers accept or decline a request within an hour during working hours. If you mark a job as Emergency it moves to the top of their queue, and same-day slots are usually available for plumbing and electrical work.',
  },
  {
    group: 'customers',
    question: 'Is the price I see the price I pay?',
    answer:
      'The base price shown on every listing covers the labour for that job and is locked in when you book — the provider cannot change it afterwards. Parts and materials beyond the standard kit are billed separately and agreed with you before any extra work starts.',
  },
  {
    group: 'customers',
    question: 'What if I need to cancel or reschedule?',
    answer:
      'You can cancel any booking that has not started yet, and you can change the time, address or notes while it is still pending. Once a provider marks a job as in progress it can no longer be edited, only cancelled.',
  },
  {
    group: 'customers',
    question: 'Are the providers actually checked?',
    answer:
      'Every provider submits identity documents and trade credentials before their profile goes live. Verified providers carry a badge on their profile and in search results. Ratings can only be left by a customer whose booking was marked complete, so scores cannot be inflated.',
  },
  {
    group: 'payments',
    question: 'How and when do I pay?',
    answer:
      'You settle directly with the provider once the job is complete and you are happy with it. RepairHub records the agreed price on the booking so there is a clear reference if anything is disputed.',
  },
  {
    group: 'payments',
    question: 'What happens if the work is not up to standard?',
    answer:
      'Raise it with the provider first — most issues are fixed on a return visit. If that does not resolve it, contact our support team with your booking reference and we will step in. Repeated complaints against a provider lead to suspension.',
  },
  {
    group: 'providers',
    question: 'What does it cost to join as a provider?',
    answer:
      'Nothing. There is no signup fee, no monthly subscription and no charge for receiving leads. You list your services, set your own base prices, and accept only the jobs you want.',
  },
  {
    group: 'providers',
    question: 'Can I control my own schedule?',
    answer:
      'Yes. Requests arrive with a proposed time and you either accept or decline. You are never auto-assigned a job, and a slot you have already accepted is blocked so you cannot be double-booked.',
  },
  {
    group: 'providers',
    question: 'How do I get more bookings?',
    answer:
      'Complete your profile, add a clear description and photo to every service, and respond quickly. Your average rating and completed job count both show in search results, so consistent good work moves you up over time.',
  },
];
