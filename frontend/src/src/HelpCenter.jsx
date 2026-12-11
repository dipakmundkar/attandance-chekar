
import {
  Mail,
  MessageCircle,
  Link,
  Headphones,
  ExternalLink,
  HelpCircle,
} from "lucide-react";

import "./HelpCenter.css";

// Apni actual details yahan add karo
const SUPPORT_EMAIL = "dipakmundkar8588@gmail.com";
const WHATSAPP_NUMBER = "917420902152";
const LINKEDIN_URL = "https://www.linkedin.com/in/dipak-mundkar-05a180312";

function HelpCenter() {
  const whatsappMessage = encodeURIComponent(
    "Hello, I need help with the Attendance Checker application."
  );

  const supportOptions = [
    {
      title: "Email Support",
      description: "Send us an email for technical support and queries.",
      detail: SUPPORT_EMAIL,
      icon: <Mail size={27} />,
      className: "email-support",
      link: `mailto:${SUPPORT_EMAIL}?subject=Attendance%20Checker%20Support`,
      buttonText: "Send Email",
    },
    {
      title: "WhatsApp Support",
      description: "Chat with us directly on WhatsApp for quick assistance.",
      detail: "Chat with our support team",
      icon: <MessageCircle size={27} />,
      className: "whatsapp-support",
      link: `https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMessage}`,
      buttonText: "Chat on WhatsApp",
    },
    {
      title: "LinkedIn Profile",
      description: "Connect with us professionally on LinkedIn.",
      detail: "Visit our LinkedIn profile",
      icon: <Link size={27} />,
      className: "linkedin-support",
      link: LINKEDIN_URL,
      buttonText: "Connect on LinkedIn",
    },
  ];

  return (
    <div className="help-center-container">

      {/* Header */}
      <div className="help-center-header">
        <div className="help-header-icon">
          <Headphones size={30} />
        </div>

        <div>
          <h2>Help & Support Center</h2>
          <p>
            Need assistance? We are here to help you.
          </p>
        </div>
      </div>

      {/* Welcome Section */}
      <div className="help-welcome-card">
        <div>
          <h2>How can we help you?</h2>
          <p>
            Have questions or facing any problems while using
            Attendance Checker? Contact us through any of the
            support options below.
          </p>
        </div>

        <HelpCircle size={55} />
      </div>

      {/* Contact Options */}
      <div className="help-section-heading">
        <h3>Contact Support</h3>
        <p>Choose your preferred way to contact us.</p>
      </div>

      <div className="support-cards">
        {supportOptions.map((option) => (
          <div className="support-card" key={option.title}>

            <div className={`support-icon ${option.className}`}>
              {option.icon}
            </div>

            <h3>{option.title}</h3>

            <p>{option.description}</p>

            <span className="support-detail">
              {option.detail}
            </span>

            <a
              href={option.link}
              target="_blank"
              rel="noopener noreferrer"
              className={`support-button ${option.className}`}
            >
              {option.buttonText}
              <ExternalLink size={16} />
            </a>

          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="help-footer">
        <Headphones size={22} />

        <div>
          <h3>We're happy to help!</h3>
          <p>
            Contact our support team whenever you need assistance.
          </p>
        </div>
      </div>

    </div>
  );
}

export default HelpCenter;
