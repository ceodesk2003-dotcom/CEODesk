import type { Metadata } from 'next';
import Link from 'next/link';
import LegalPage, { LegalSection, LEGAL_CONTACT } from '@/views/Legal/LegalPage';

export const metadata: Metadata = {
  title: 'Terms of Service · CEODesk',
  description: 'The rules for using CEODesk: accounts, workspaces, your content, AI features and our responsibilities.',
};

const mail = <a href={`mailto:${LEGAL_CONTACT}`}>{LEGAL_CONTACT}</a>;

export default function TermsPage() {
  return (
    <LegalPage
      current="terms"
      title="Terms of Service"
      intro="These terms are the agreement between you and CEODesk when you use the CEODesk web app. Please read them. By signing in or using CEODesk, you agree to them."
    >
      <LegalSection id="service" title="1. The service">
        <p>
          CEODesk (“CEODesk”, “we”, “us”) provides a shared workspace for companies: tasks and errors with owners, teams
          and projects, channels and private messages, daily reports, documents, a daily briefing and GodsEye, an AI
          assistant that answers questions about the workspace. Together these are the “Service”.
        </p>
        <p>
          How we handle personal information is explained in our <Link href="/privacy">Privacy Policy</Link>, which is
          part of these terms.
        </p>
      </LegalSection>

      <LegalSection id="who" title="2. Who can use CEODesk">
        <ul>
          <li>You must be at least 18 years old.</li>
          <li>
            If you create a workspace for a company or join one, you confirm that you are allowed to act for that company
            and to accept these terms for it. “You” then also means that company.
          </li>
          <li>You may not use CEODesk if the law where you live forbids it.</li>
        </ul>
      </LegalSection>

      <LegalSection id="accounts" title="3. Your account">
        <p>
          You sign in with your Google account. Keep that account secure: what happens under your sign-in is your
          responsibility. Tell us at {mail} if you think someone else is using your account.
        </p>
      </LegalSection>

      <LegalSection id="workspaces" title="4. Workspaces and roles">
        <ul>
          <li>
            The person who creates a workspace is its owner. The owner and the CEO control the workspace: they can invite
            and remove people, set roles, and delete the workspace with everything in it.
          </li>
          <li>Admins can manage teams, people, invitations and projects. Team leads manage their teams’ work.</li>
          <li>
            People see work according to their role, as described in our Privacy Policy. The company that runs a
            workspace is responsible for who it invites and what roles it gives them.
          </li>
          <li>
            If you leave a company or are removed from its workspace, the work you created there stays with that
            company.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="content" title="5. Your content">
        <p>
          “Content” is everything you and your team put into CEODesk: tasks, comments, messages, reports, to-dos,
          document links and documents.
        </p>
        <ul>
          <li>
            <strong>You keep ownership.</strong> Content in a workspace belongs to you or to the company that runs the
            workspace. We claim no ownership of it.
          </li>
          <li>
            <strong>Permission to run the Service.</strong> You give us permission to store, copy, process, show and send
            your content to our service providers, including AI providers, only as needed to run, secure and improve the
            Service for you. This permission ends when the content is deleted, except for copies we must keep by law or
            that remain for a short time in backups.
          </li>
          <li>
            <strong>Your responsibility.</strong> You confirm you have the right to put your content into CEODesk,
            including documents you link to and let GodsEye read, and that doing so does not break any law or anyone’s
            rights.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="use" title="6. Acceptable use">
        <p>You agree not to:</p>
        <ul>
          <li>break the law, or help anyone else break it;</li>
          <li>harass, threaten or abuse other people, or post hateful or sexually explicit content;</li>
          <li>upload content that infringes someone’s copyright, trademark, privacy or other rights;</li>
          <li>upload malware, or try to break into, overload or disrupt CEODesk or other people’s accounts;</li>
          <li>try to read content your role does not allow you to see;</li>
          <li>copy, resell or reverse-engineer the Service, or use automated tools to collect data from it;</li>
          <li>use CEODesk to send spam, including invitations to people who did not ask for them.</li>
        </ul>
      </LegalSection>

      <LegalSection id="ai" title="7. AI features">
        <p>
          GodsEye, the daily briefing and Home search use AI. AI can be incomplete or wrong. GodsEye shows its sources so
          you can check them. Check important answers before you act on them, and do not use AI output as legal,
          financial, medical or other professional advice. You are responsible for decisions you make with it.
        </p>
      </LegalSection>

      <LegalSection id="third" title="8. Other services">
        <p>
          CEODesk works with services from other companies, such as Google sign-in and Google Drive. Your use of those
          services is governed by their own terms. We are not responsible for them, and they may change or stop working
          in ways that affect CEODesk.
        </p>
      </LegalSection>

      <LegalSection id="fees" title="9. Fees">
        <p>
          If we introduce paid plans, we will tell you the price and terms in advance. You will not be charged unless you
          agree to pay.
        </p>
      </LegalSection>

      <LegalSection id="changes-service" title="10. Changes to the Service">
        <p>
          We keep improving CEODesk, so features may change, be added or be removed. If we remove something important or
          plan to stop the Service, we will tell you in advance where we reasonably can, so you have time to save your
          content.
        </p>
      </LegalSection>

      <LegalSection id="ending" title="11. Ending your use">
        <ul>
          <li>
            You can stop using CEODesk at any time. To delete your account, write to {mail}. A workspace owner or CEO can
            delete their workspace at any time.
          </li>
          <li>
            We may suspend or close an account or workspace that breaks these terms, puts others at risk, or where the law
            requires it. Where reasonable, we will tell you first and give you a chance to fix the problem.
          </li>
          <li>Sections 5, 7 and 12 to 16 continue to apply after your use ends.</li>
        </ul>
      </LegalSection>

      <LegalSection id="disclaimer" title="12. No guarantees">
        <p>
          We work hard to keep CEODesk available, secure and correct, but we provide it “as is” and “as available”. To the
          extent the law allows, we make no promises that it will always be available, free of errors, or suitable for a
          particular purpose. Keep your own copies of content you cannot afford to lose.
        </p>
      </LegalSection>

      <LegalSection id="liability" title="13. Limits on our liability">
        <p>
          To the extent the law allows, CEODesk is not liable for indirect or consequential losses, such as lost profits,
          lost revenue, lost data or harm to reputation. Our total liability for any claim about the Service is limited to
          the amount you paid us in the 12 months before the claim, or USD 100 (or the same amount in Indian rupees) if
          you paid nothing. Nothing in these terms limits liability that cannot be limited by law, such as for fraud.
        </p>
      </LegalSection>

      <LegalSection id="indemnity" title="14. Your responsibility to us">
        <p>
          If someone makes a claim against CEODesk because of your content or because you broke these terms, you agree
          to cover our reasonable costs of dealing with it, to the extent the law allows.
        </p>
      </LegalSection>

      <LegalSection id="law" title="15. Law and disputes">
        <p>Before going to court, please write to us at {mail}. Most problems can be solved this way.</p>
        <h3>If you are in India</h3>
        <p>
          These terms are governed by the laws of India, including the Information Technology Act, 2000 and the Digital
          Personal Data Protection Act, 2023. The courts of India have jurisdiction over any dispute.
        </p>
        <h3>If you are in the United States</h3>
        <p>
          These terms are governed by the laws of the United States and of the state where you live, without regard to
          conflict-of-law rules. Disputes are handled by the courts that have jurisdiction where you live, unless the law
          allows a different place.
        </p>
        <p>
          If you are elsewhere, the laws of India apply, unless the law where you live gives you rights that cannot be
          taken away.
        </p>
      </LegalSection>

      <LegalSection id="changes" title="16. Changes to these terms">
        <p>
          We may update these terms. We will change the date at the top, and for important changes we will tell you in
          CEODesk or by email before they take effect. If you keep using CEODesk after that, you accept the new terms. If
          you do not agree, stop using CEODesk and ask us to delete your account.
        </p>
        <p>
          If any part of these terms cannot be enforced, the rest still applies. These terms and the Privacy Policy are
          the whole agreement between you and us about the Service.
        </p>
      </LegalSection>

      <LegalSection id="contact" title="17. Contact">
        <p>Questions about these terms: {mail}.</p>
      </LegalSection>
    </LegalPage>
  );
}
