/**
 * Build the subject, plain-text fallback, and HTML body for a new user's welcome email.
 */
export function buildWelcomeEmail({ name }) {
  const safeName = name || "Learner";

  return {
    subject: "Your LearnLoop account is ready",
    text: `Hello ${safeName},

Your LearnLoop account has been created successfully.

You can now sign in to continue learning, practise coding, prepare for placements, and track your progress.

Regards,
LearnLoop Support`,
    html: `
      <div style="
        margin: 0;
        padding: 35px 15px;
        background-color: #080808;
        font-family: Arial, Helvetica, sans-serif;
        color: #ffffff;
      ">
        <div style="
          max-width: 560px;
          margin: auto;
          background-color: #111111;
          border: 1px solid #252525;
          border-radius: 14px;
          overflow: hidden;
        ">
          <div style="padding: 28px 32px; border-bottom: 1px solid #252525;">
            <h2 style="margin: 0; color: #5CFFC8; font-size: 23px; letter-spacing: -0.5px;">
              LearnLoop<span style="color: #ffffff;">.</span>
            </h2>
          </div>

          <div style="padding: 35px 32px;">
            <div style="
              display: inline-block;
              padding: 7px 12px;
              background-color: #15352c;
              color: #5CFFC8;
              border-radius: 20px;
              font-size: 12px;
              font-weight: bold;
            ">
              ACCOUNT CREATED SUCCESSFULLY
            </div>

            <h1 style="
              margin: 24px 0 14px;
              color: #ffffff;
              font-size: 28px;
              line-height: 1.3;
              letter-spacing: -0.7px;
            ">
              Welcome to LearnLoop!
            </h1>

            <p style="color: #d1d5db; font-size: 15px;">Hello ${safeName},</p>

            <p style="color: #a1a1aa; font-size: 14px; line-height: 1.8;">
              Your account has been created successfully.
              You're all set to learn, practise coding, prepare
              for placements, and track your progress.
            </p>

            <div style="
              margin: 25px 0;
              padding: 20px;
              background-color: #191919;
              border: 1px solid #292929;
              border-radius: 10px;
            ">
              <h3 style="margin: 0 0 16px; color: #ffffff; font-size: 15px;">
                Your learning journey starts here
              </h3>
              <p style="margin: 10px 0; color: #c4c4c4; font-size: 14px;">
                <span style="color: #5CFFC8;">&#10003;</span> &nbsp; Skill assessments
              </p>
              <p style="margin: 10px 0; color: #c4c4c4; font-size: 14px;">
                <span style="color: #5CFFC8;">&#10003;</span> &nbsp; Coding practice
              </p>
              <p style="margin: 10px 0; color: #c4c4c4; font-size: 14px;">
                <span style="color: #5CFFC8;">&#10003;</span> &nbsp; Placement preparation
              </p>
              <p style="margin: 10px 0 0; color: #c4c4c4; font-size: 14px;">
                <span style="color: #5CFFC8;">&#10003;</span> &nbsp; Progress tracking
              </p>
            </div>

            <p style="color: #a1a1aa; font-size: 14px; line-height: 1.7;">
              Your next step starts now. Sign in to LearnLoop and
              make every learning session count.
            </p>

            <p style="margin-top: 30px; color: #d1d5db; font-size: 14px; line-height: 1.7;">
              Regards,<br />
              <strong style="color: #5CFFC8;">LearnLoop Support</strong>
            </p>
          </div>

          <div style="
            padding: 20px 32px;
            background-color: #0d0d0d;
            border-top: 1px solid #252525;
            text-align: center;
          ">
            <p style="margin: 0; color: #71717a; font-size: 11px; line-height: 1.7;">
              You received this email because a LearnLoop
              account was created using this email address.
            </p>
            <p style="margin: 10px 0 0; color: #52525b; font-size: 11px;">
              &copy; 2026 LearnLoop. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    `
  };
}
