"use client";

import { useEffect, useState } from "react";
import StepProgress from "@/components/StepProgress";
import VisitorDetailsForm from "@/components/VisitorDetailsForm";
import ProposeTimeForm from "@/components/ProposeTimeForm";
import BrandHeader from "@/components/BrandHeader";
import HyperlinkCopier from "@/components/HyperlinkCopier";
import OfficeMap from "@/components/OfficeMap";
import { OTHER_VISITOR_TYPE } from "@/lib/visitorTypes";
import { VISITOR_AGREEMENT_TEXT } from "@/lib/agreementText";

// No separate "Agreement" step anymore - the visitor-terms notice is shown
// on the last screen before submission (the Time step, since it comes after
// Details here), and clicking "Register" there is the acknowledgment.
const STEPS = ["Details", "Time", "Done"];

export default function PreregisterOpenForm({ facility }) {
  const [step, setStep] = useState(0);
  const [hosts, setHosts] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [checkinUrl, setCheckinUrl] = useState("");
  const [values, setValues] = useState({
    full_name: "",
    email: "",
    phone: "",
    company: "",
    visitor_type: "",
    visitor_type_detail: "",
    host_id: "",
    notes: "",
    is_group: false,
    additional_visitor_count: "",
    additional_visitor_names: "",
    group_members: [],
  });
  const [preferredTime, setPreferredTime] = useState("");

  useEffect(() => {
    fetch("/api/hosts")
      .then((r) => r.json())
      .then((d) => setHosts(d.hosts || []))
      .catch(() => setHosts([]));
  }, []);

  const submit = async () => {
    setSubmitting(true);
    setSubmitError("");
    // "Other" combines the picked type + the free-text detail into one
    // string before sending, e.g. "Other: Passport renewal" - same
    // convention already used for `purpose` on the request-invite/preregister
    // staff tools (see lib/visitorTypes.js).
    const finalVisitorType =
      values.visitor_type === OTHER_VISITOR_TYPE && values.visitor_type_detail
        ? `${OTHER_VISITOR_TYPE}: ${values.visitor_type_detail}`
        : values.visitor_type;
    try {
      const res = await fetch("/api/preregister-open", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          visitor_type: finalVisitorType,
          additional_visitor_count: values.is_group ? values.additional_visitor_count : 0,
          additional_visitor_names: values.is_group ? values.additional_visitor_names : "",
          group_members: values.is_group ? values.group_members : [],
          proposed_alternative_time: preferredTime || null,
          agreed: true,
          facility: facility.key,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      setCheckinUrl(data.checkinUrl);
      setStep(2);
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="kiosk-shell">
      <div className="kiosk-header">
        <BrandHeader label="Pre-registration" companyName={facility.label} logoSrc={facility.logo} logoHeight={facility.logoHeight} />
      </div>

      <StepProgress steps={STEPS} currentIndex={step} />

      <div className="card">
        {step === 0 && (
          <VisitorDetailsForm
            hosts={hosts}
            values={values}
            onChange={setValues}
            onNext={() => setStep(1)}
          />
        )}

        {step === 1 && (
          <div>
            <h3>Preferred time (optional)</h3>
            <p className="helper-text" style={{ marginBottom: 4 }}>
              Let your host know when you'd like to visit.
            </p>
            <ProposeTimeForm
              value={preferredTime}
              onChange={setPreferredTime}
              label="+ Add a preferred date and time"
            />
            <div className="nda-box">{VISITOR_AGREEMENT_TEXT}</div>
            <button className="btn btn-primary" onClick={submit} disabled={submitting}>
              {submitting ? "Registering…" : "Register"}
            </button>
            {submitError && <p className="error-text">{submitError}</p>}
          </div>
        )}

        {step === 2 && (
          <div>
            <div className="confirm-wrap" style={{ paddingBottom: 8 }}>
              <div className="confirm-icon">✓</div>
              <h2>You're pre-registered</h2>
              <p className="helper-text" style={{ marginBottom: 20 }}>
                Your host has been notified. Save this link & open it when you arrive to check in:
              </p>
            </div>
            <HyperlinkCopier url={checkinUrl} defaultText="My check-in link" />
            <OfficeMap location={facility.location} />
          </div>
        )}
      </div>
    </main>
  );
}
