import type { Metadata } from 'next';
import LegalPage, { LegalSection, LEGAL_CONTACT } from '@/views/Legal/LegalPage';

export const metadata: Metadata = {
  title: 'Privacy Policy · CEODesk',
  description: 'What CEODesk collects, why, who can see it, and the choices you have.',
};

const mail = <a href={`mailto:${LEGAL_CONTACT}`}>{LEGAL_CONTACT}</a>;

export default function PrivacyPage() {
  return (
    <LegalPage
      current="privacy"
      title="Privacy Policy"
      intro="This policy explains what CEODesk collects when you use it, why, who can see it, and the choices you have. We wrote it in plain words. If anything is unclear, write to us."
    >
      <LegalSection id="who" title="1. Who we are">
        <p>
          CEODesk (“CEODesk”, “we”, “us”) runs the CEODesk web app, a shared workspace for a company’s tasks, teams,
          daily reports, messages and documents. You can reach us about privacy at {mail}.
        </p>
        <p>
          A company that uses CEODesk creates a workspace and invites its people. The company decides who joins its
          workspace and what goes into it. For the content inside a workspace, we act on that company’s behalf. For your
          account itself, we are responsible.
        </p>
      </LegalSection>

      <LegalSection id="collect" title="2. What we collect">
        <h3>From your Google account</h3>
        <p>
          You sign in with Google. Google gives us your name, email address and profile photo. We do not receive your
          Google password, and we do not get access to your Gmail, Calendar or Drive through sign-in.
        </p>

        <h3>What you and your team put into a workspace</h3>
        <ul>
          <li>Your role, job title and the teams and projects you belong to.</li>
          <li>Tasks and errors, their comments, due dates, status changes and reviews.</li>
          <li>Messages in team, project and company channels.</li>
          <li>Private messages between two people in the Inbox.</li>
          <li>Daily end-of-day reports: what you did, what is next, and whether you are on track, at risk or blocked.</li>
          <li>Your personal to-dos.</li>
          <li>Notifications about work that involves you.</li>
          <li>
            Links to documents, such as Google Drive files. If the person who added a link chooses to let GodsEye read
            it, and the file is shared as “Anyone with the link”, we download the file and keep its text.
          </li>
          <li>Questions you ask GodsEye, our AI assistant, and its answers.</li>
          <li>Invitations: the email address, role and team of the person being invited.</li>
        </ul>

        <h3>Technical information</h3>
        <ul>
          <li>
            Error reports, so we can fix problems: what failed, the page, your browser and device type. For a small
            share of visits, and for visits where an error happens, we also keep a recording of the clicks and page
            changes. These recordings hide all text and everything you type.
          </li>
          <li>Bug reports you send us with “Report a bug”, including anything you write in them.</li>
          <li>A count of how much our AI features are used, per workspace, so we can manage cost.</li>
          <li>Small settings stored in your browser (see section 9).</li>
        </ul>
        <p>We do not use advertising or tracking tools, and we do not buy information about you from others.</p>
      </LegalSection>

      <LegalSection id="use" title="3. How we use it">
        <ul>
          <li>To run CEODesk: sign you in, show your workspace, and keep it up to date as people work.</li>
          <li>To show each person what needs them: their Home page, notifications and daily briefing.</li>
          <li>To let people search their workspace and ask GodsEye questions about it.</li>
          <li>To send invitations by email when someone invites you.</li>
          <li>To find and fix errors and keep the service secure.</li>
          <li>To answer you when you write to us.</li>
          <li>To meet legal duties.</li>
        </ul>
        <p>We do not sell your information. We do not use it for advertising.</p>
      </LegalSection>

      <LegalSection id="ai" title="4. AI features">
        <p>
          Some features use Google’s Gemini AI models. To make them work, we send Google only what each feature needs:
        </p>
        <ul>
          <li>
            <strong>GodsEye:</strong> your question and the workspace records you are allowed to see that relate to it.
          </li>
          <li>
            <strong>Daily briefing:</strong> a short summary of the tasks and reports on your Home page, so the AI can
            write your morning summary.
          </li>
          <li>
            <strong>Home search:</strong> the words you type and the names of teams, projects and people you can see,
            so the right results open.
          </li>
          <li>
            <strong>Documents:</strong> the text of documents someone chose to let GodsEye read.
          </li>
        </ul>
        <p>
          To make search work, we also turn text into number codes (“embeddings”). Some are made by Google, some inside
          our database. We keep a search index with Zilliz that holds these codes and record IDs, not your text.
        </p>
        <p>
          <strong>Private messages and personal to-dos are never sent to AI</strong>, never used for search, and never
          appear in anyone else’s briefing. Google handles what we send under its terms for its AI service.
        </p>
        <p>AI can be wrong. GodsEye shows where its answers come from, so you can check them.</p>
      </LegalSection>

      <LegalSection id="see" title="5. Who can see what">
        <ul>
          <li>
            <strong>Inside your workspace:</strong> people see work by their role. Members see their own work and the
            teams and projects they belong to. Team leads also see the teams they lead. The CEO and admins see the whole
            workspace. Documents can be shared with the whole company, one team or one project.
          </li>
          <li>
            <strong>Private messages:</strong> only the two people in a conversation can read it. Not the CEO, not
            admins, not GodsEye.
          </li>
          <li>
            <strong>Personal to-dos:</strong> only you can see them.
          </li>
          <li>
            <strong>Other workspaces:</strong> people outside your workspace cannot see anything in it.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="providers" title="6. Companies that help us">
        <p>We use these service providers. They process information only to provide their service to us.</p>
        <ul>
          <li>
            <strong>Supabase:</strong> our database, sign-in and background jobs.
          </li>
          <li>
            <strong>Google:</strong> sign-in, Gemini AI models, and reading Drive files you choose to share.
          </li>
          <li>
            <strong>Zilliz:</strong> the search index described in section 4.
          </li>
          <li>
            <strong>Sentry:</strong> error reports, bug reports and the masked recordings described in section 2.
          </li>
          <li>
            <strong>Our email provider:</strong> to deliver invitation emails.
          </li>
        </ul>
        <p>
          We may also share information when the law requires it, to protect people’s safety or our rights, or as part
          of a merger or sale of our business. If that happens, this policy keeps applying to your information.
        </p>
      </LegalSection>

      <LegalSection id="keep" title="7. How long we keep it">
        <ul>
          <li>Workspace content stays while the workspace exists.</li>
          <li>
            When the workspace’s owner or CEO deletes a workspace, we delete its tasks, messages, reports, documents,
            search index and AI records.
          </li>
          <li>You can delete your own messages and comments. Deleted messages are gone for everyone.</li>
          <li>Daily briefings are deleted after 30 days.</li>
          <li>Invitations stop working after 7 days.</li>
          <li>
            To delete your account, write to {mail}. We delete your account within 30 days. Work you created inside a
            company’s workspace, such as tasks and reports, belongs to that company and may stay in its workspace.
          </li>
          <li>Error reports are kept by Sentry for a limited time and then deleted.</li>
          <li>
            If you try the demo company, we keep your internet address for one day after a wrong demo password, to
            limit guessing. Anything you change in the demo is undone every night.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="security" title="8. How we protect it">
        <p>
          All traffic to CEODesk is encrypted. Our database checks every request against your role, so people can read
          only what they are allowed to see. Only a few people at CEODesk can access production systems, and only to run
          and fix the service. No system is perfectly secure; if a breach affects you, we will tell you and the
          authorities as the law requires.
        </p>
      </LegalSection>

      <LegalSection id="cookies" title="9. Cookies and browser storage">
        <p>We use only what CEODesk needs to work:</p>
        <ul>
          <li>Sign-in cookies, which keep you signed in.</li>
          <li>
            Small settings in your browser, such as whether the side menu is open, the last workspace you used, and
            whether you have already seen today’s briefing appear.
          </li>
          <li>While you accept an invitation, the invitation details, until you finish.</li>
          <li>If you open the demo company, a cookie that lets you switch person for 8 hours without the password again.</li>
        </ul>
        <p>We do not use advertising or analytics cookies.</p>
      </LegalSection>

      <LegalSection id="transfers" title="10. Where your information is processed">
        <p>
          Our service providers run servers in different countries, including the United States and India. Your
          information may be processed outside the country where you live. When it is, we rely on our providers’
          contracts and safeguards to protect it.
        </p>
      </LegalSection>

      <LegalSection id="rights" title="11. Your rights">
        <p>Wherever you live, you can ask us to:</p>
        <ul>
          <li>tell you what information we have about you, and give you a copy;</li>
          <li>correct information that is wrong;</li>
          <li>delete your information;</li>
          <li>stop processing that is based on your consent.</li>
        </ul>
        <p>
          Write to {mail}. We answer within 30 days. If your request is about content inside a company’s workspace, we
          may need to work with that company, because it controls that content.
        </p>

        <h3>If you are in India</h3>
        <p>
          You have the rights given by the Digital Personal Data Protection Act, 2023, including the right to access,
          correct and erase your personal data, to have your complaints handled, and to name someone who can use your
          rights if you die or cannot act. Our grievance contact is CEODesk at {mail}. If you are not satisfied with our
          answer, you can complain to the Data Protection Board of India.
        </p>

        <h3>If you are in the United States</h3>
        <p>
          Depending on your state, such as California, you may have the right to know what personal information we
          collect and how we use it, to get a copy, to correct it, and to delete it. We do not sell or share your
          personal information for targeted advertising, and we do not use sensitive personal information to infer
          things about you. We will not treat you differently for using your rights. You may use an authorized agent;
          we may ask you to confirm your identity first.
        </p>
      </LegalSection>

      <LegalSection id="children" title="12. Children">
        <p>
          CEODesk is a work tool for adults. You must be at least 18 to use it. We do not knowingly collect information
          from anyone under 18. If you think a child has given us information, write to us and we will delete it.
        </p>
      </LegalSection>

      <LegalSection id="changes" title="13. Changes to this policy">
        <p>
          If we change this policy, we will update the date at the top. If the change is important, we will tell you in
          CEODesk or by email before it takes effect.
        </p>
      </LegalSection>

      <LegalSection id="contact" title="14. Contact">
        <p>Questions, requests or complaints about privacy: {mail}.</p>
      </LegalSection>
    </LegalPage>
  );
}
