"use client";

import {
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  CreditCard,
  Eye,
  Globe,
  Lock,
  Mail,
  XCircle,
} from "lucide-react";
import React, { useEffect, useState } from "react";

// Types for popupData
interface AnonymousPopupData {
  type: "anonymous";
  ip: string;
  location: string;
  isp: string;
  usageType: string;
}

interface MaliciousPopupData {
  type: "malicious";
  score: number;
  status: string;
  transactionId: string;
  reasons: string[];
}

type PopupData = AnonymousPopupData | MaliciousPopupData | null;

const neoBankFraudPOC = () => {
  const [activeTab, setActiveTab] = useState("user-form");
  const [apiKey, setApiKey] = useState('J8JJT0C2RTGIZNH2B0QWAKHWPNBBTBAX');

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [showDeniedPopup, setShowDeniedPopup] = useState(false);
  const [showMaliciousPopup, setShowMaliciousPopup] = useState(false);
  const [popupData, setPopupData] = useState<PopupData>(null);

  // Stepper State
  const [step, setStep] = useState(1);
  const [buttonLoading, setButtonLoading] = useState(false);

  // User Form State
  const [userForm, setUserForm] = useState({
    ip: "",
    email: "",
    phone: "",
    firstName: "",
    lastName: "",
    username: "",
  });

  // Credit Card Form State
  const [cardForm, setCardForm] = useState({
    ip: "",
    email: "",
    cardNumber: "",
    orderId: "",
    amount: "",
    currency: "USD",
    firstName: "",
    lastName: "",
  });

  // Address Form State
  const [addressForm, setAddressForm] = useState({
    ip: "",
    email: "",
    billingAddress: "",
    billingCity: "",
    billingState: "",
    billingCountry: "",
    billingZip: "",
    shippingAddress: "",
    shippingCity: "",
    shippingState: "",
    shippingCountry: "",
    shippingZip: "",
  });

  // Network Check Form State
  const [networkForm, setNetworkForm] = useState({
    ip: "",
    email: "test@example.com",
  });

  // Country codes for dropdown (with labels) - updated to full ISO list
  const countryCodeOptions = [
    { code: "AF", label: "Afghanistan" },
    { code: "AX", label: "Aland Islands" },
    { code: "AL", label: "Albania" },
    { code: "DZ", label: "Algeria" },
    { code: "AS", label: "American Samoa" },
    { code: "AD", label: "Andorra" },
    { code: "AO", label: "Angola" },
    { code: "AI", label: "Anguilla" },
    { code: "AQ", label: "Antarctica" },
    { code: "AG", label: "Antigua and Barbuda" },
    { code: "AR", label: "Argentina" },
    { code: "AM", label: "Armenia" },
    { code: "AW", label: "Aruba" },
    { code: "AU", label: "Australia" },
    { code: "AT", label: "Austria" },
    { code: "AZ", label: "Azerbaijan" },
    { code: "BS", label: "Bahamas" },
    { code: "BH", label: "Bahrain" },
    { code: "BD", label: "Bangladesh" },
    { code: "BB", label: "Barbados" },
    { code: "BY", label: "Belarus" },
    { code: "BE", label: "Belgium" },
    { code: "BZ", label: "Belize" },
    { code: "BJ", label: "Benin" },
    { code: "BM", label: "Bermuda" },
    { code: "BT", label: "Bhutan" },
    { code: "BO", label: "Bolivia (Plurinational State of)" },
    { code: "BQ", label: "Bonaire, Sint Eustatius and Saba" },
    { code: "BA", label: "Bosnia and Herzegovina" },
    { code: "BW", label: "Botswana" },
    { code: "BV", label: "Bouvet Island" },
    { code: "BR", label: "Brazil" },
    { code: "IO", label: "British Indian Ocean Territory" },
    { code: "BN", label: "Brunei Darussalam" },
    { code: "BG", label: "Bulgaria" },
    { code: "BF", label: "Burkina Faso" },
    { code: "BI", label: "Burundi" },
    { code: "CV", label: "Cabo Verde" },
    { code: "KH", label: "Cambodia" },
    { code: "CM", label: "Cameroon" },
    { code: "CA", label: "Canada" },
    { code: "KY", label: "Cayman Islands" },
    { code: "CF", label: "Central African Republic" },
    { code: "TD", label: "Chad" },
    { code: "CL", label: "Chile" },
    { code: "CN", label: "China" },
    { code: "CX", label: "Christmas Island" },
    { code: "CC", label: "Cocos (Keeling) Islands" },
    { code: "CO", label: "Colombia" },
    { code: "KM", label: "Comoros" },
    { code: "CG", label: "Congo" },
    { code: "CD", label: "Congo (Democratic Republic of the)" },
    { code: "CK", label: "Cook Islands" },
    { code: "CR", label: "Costa Rica" },
    { code: "CI", label: "Cote d'Ivoire" },
    { code: "HR", label: "Croatia" },
    { code: "CU", label: "Cuba" },
    { code: "CW", label: "Curaçao" },
    { code: "CY", label: "Cyprus" },
    { code: "CZ", label: "Czechia" },
    { code: "DK", label: "Denmark" },
    { code: "DJ", label: "Djibouti" },
    { code: "DM", label: "Dominica" },
    { code: "DO", label: "Dominican Republic" },
    { code: "EC", label: "Ecuador" },
    { code: "EG", label: "Egypt" },
    { code: "SV", label: "El Salvador" },
    { code: "GQ", label: "Equatorial Guinea" },
    { code: "ER", label: "Eritrea" },
    { code: "EE", label: "Estonia" },
    { code: "SZ", label: "Eswatini" },
    { code: "ET", label: "Ethiopia" },
    { code: "FK", label: "Falkland Islands (Malvinas)" },
    { code: "FO", label: "Faroe Islands" },
    { code: "FJ", label: "Fiji" },
    { code: "FI", label: "Finland" },
    { code: "FR", label: "France" },
    { code: "GF", label: "French Guiana" },
    { code: "PF", label: "French Polynesia" },
    { code: "TF", label: "French Southern Territories" },
    { code: "GA", label: "Gabon" },
    { code: "GM", label: "Gambia" },
    { code: "GE", label: "Georgia" },
    { code: "DE", label: "Germany" },
    { code: "GH", label: "Ghana" },
    { code: "GI", label: "Gibraltar" },
    { code: "GR", label: "Greece" },
    { code: "GL", label: "Greenland" },
    { code: "GD", label: "Grenada" },
    { code: "GP", label: "Guadeloupe" },
    { code: "GU", label: "Guam" },
    { code: "GT", label: "Guatemala" },
    { code: "GG", label: "Guernsey" },
    { code: "GN", label: "Guinea" },
    { code: "GW", label: "Guinea-Bissau" },
    { code: "GY", label: "Guyana" },
    { code: "HT", label: "Haiti" },
    { code: "HM", label: "Heard Island and McDonald Islands" },
    { code: "VA", label: "Holy See" },
    { code: "HN", label: "Honduras" },
    { code: "HK", label: "Hong Kong" },
    { code: "HU", label: "Hungary" },
    { code: "IS", label: "Iceland" },
    { code: "IN", label: "India" },
    { code: "ID", label: "Indonesia" },
    { code: "IR", label: "Iran (Islamic Republic of)" },
    { code: "IQ", label: "Iraq" },
    { code: "IE", label: "Ireland" },
    { code: "IM", label: "Isle of Man" },
    { code: "IL", label: "Israel" },
    { code: "IT", label: "Italy" },
    { code: "JM", label: "Jamaica" },
    { code: "JP", label: "Japan" },
    { code: "JE", label: "Jersey" },
    { code: "JO", label: "Jordan" },
    { code: "KZ", label: "Kazakhstan" },
    { code: "KE", label: "Kenya" },
    { code: "KI", label: "Kiribati" },
    { code: "KP", label: "Korea (Democratic People's Republic of)" },
    { code: "KR", label: "Korea (Republic of)" },
    { code: "KW", label: "Kuwait" },
    { code: "KG", label: "Kyrgyzstan" },
    { code: "LA", label: "Lao People's Democratic Republic" },
    { code: "LV", label: "Latvia" },
    { code: "LB", label: "Lebanon" },
    { code: "LS", label: "Lesotho" },
    { code: "LR", label: "Liberia" },
    { code: "LY", label: "Libya" },
    { code: "LI", label: "Liechtenstein" },
    { code: "LT", label: "Lithuania" },
    { code: "LU", label: "Luxembourg" },
    { code: "MO", label: "Macao" },
    { code: "MG", label: "Madagascar" },
    { code: "MW", label: "Malawi" },
    { code: "MY", label: "Malaysia" },
    { code: "MV", label: "Maldives" },
    { code: "ML", label: "Mali" },
    { code: "MT", label: "Malta" },
    { code: "MH", label: "Marshall Islands" },
    { code: "MQ", label: "Martinique" },
    { code: "MR", label: "Mauritania" },
    { code: "MU", label: "Mauritius" },
    { code: "YT", label: "Mayotte" },
    { code: "MX", label: "Mexico" },
    { code: "FM", label: "Micronesia (Federated States of)" },
    { code: "MD", label: "Moldova (Republic of)" },
    { code: "MC", label: "Monaco" },
    { code: "MN", label: "Mongolia" },
    { code: "ME", label: "Montenegro" },
    { code: "MS", label: "Montserrat" },
    { code: "MA", label: "Morocco" },
    { code: "MZ", label: "Mozambique" },
    { code: "MM", label: "Myanmar" },
    { code: "NA", label: "Namibia" },
    { code: "NR", label: "Nauru" },
    { code: "NP", label: "Nepal" },
    { code: "NL", label: "Netherlands" },
    { code: "NC", label: "New Caledonia" },
    { code: "NZ", label: "New Zealand" },
    { code: "NI", label: "Nicaragua" },
    { code: "NE", label: "Niger" },
    { code: "NG", label: "Nigeria" },
    { code: "NU", label: "Niue" },
    { code: "NF", label: "Norfolk Island" },
    { code: "MK", label: "North Macedonia" },
    { code: "MP", label: "Northern Mariana Islands" },
    { code: "NO", label: "Norway" },
    { code: "OM", label: "Oman" },
    { code: "PK", label: "Pakistan" },
    { code: "PW", label: "Palau" },
    { code: "PS", label: "Palestine, State of" },
    { code: "PA", label: "Panama" },
    { code: "PG", label: "Papua New Guinea" },
    { code: "PY", label: "Paraguay" },
    { code: "PE", label: "Peru" },
    { code: "PH", label: "Philippines" },
    { code: "PN", label: "Pitcairn" },
    { code: "PL", label: "Poland" },
    { code: "PT", label: "Portugal" },
    { code: "PR", label: "Puerto Rico" },
    { code: "QA", label: "Qatar" },
    { code: "RE", label: "Reunion" },
    { code: "RO", label: "Romania" },
    { code: "RU", label: "Russian Federation" },
    { code: "RW", label: "Rwanda" },
    { code: "BL", label: "Saint Barthelemy" },
    { code: "SH", label: "Saint Helena, Ascension and Tristan da Cunha" },
    { code: "KN", label: "Saint Kitts and Nevis" },
    { code: "LC", label: "Saint Lucia" },
    { code: "MF", label: "Saint Martin (French Part)" },
    { code: "PM", label: "Saint Pierre and Miquelon" },
    { code: "VC", label: "Saint Vincent and the Grenadines" },
    { code: "WS", label: "Samoa" },
    { code: "SM", label: "San Marino" },
    { code: "ST", label: "Sao Tome and Principe" },
    { code: "SA", label: "Saudi Arabia" },
    { code: "SN", label: "Senegal" },
    { code: "RS", label: "Serbia" },
    { code: "SC", label: "Seychelles" },
    { code: "SL", label: "Sierra Leone" },
    { code: "SG", label: "Singapore" },
    { code: "SX", label: "Sint Maarten (Dutch Part)" },
    { code: "SK", label: "Slovakia" },
    { code: "SI", label: "Slovenia" },
    { code: "SB", label: "Solomon Islands" },
    { code: "SO", label: "Somalia" },
    { code: "ZA", label: "South Africa" },
    { code: "GS", label: "South Georgia and the South Sandwich Islands" },
    { code: "SS", label: "South Sudan" },
    { code: "ES", label: "Spain" },
    { code: "LK", label: "Sri Lanka" },
    { code: "SD", label: "Sudan" },
    { code: "SR", label: "Suriname" },
    { code: "SJ", label: "Svalbard and Jan Mayen" },
    { code: "SE", label: "Sweden" },
    { code: "CH", label: "Switzerland" },
    { code: "SY", label: "Syrian Arab Republic" },
    { code: "TW", label: "Taiwan (Province of China)" },
    { code: "TJ", label: "Tajikistan" },
    { code: "TZ", label: "Tanzania, United Republic of" },
    { code: "TH", label: "Thailand" },
    { code: "TL", label: "Timor-Leste" },
    { code: "TG", label: "Togo" },
    { code: "TK", label: "Tokelau" },
    { code: "TO", label: "Tonga" },
    { code: "TT", label: "Trinidad and Tobago" },
    { code: "TN", label: "Tunisia" },
    { code: "TR", label: "Turkey" },
    { code: "TM", label: "Turkmenistan" },
    { code: "TC", label: "Turks and Caicos Islands" },
    { code: "TV", label: "Tuvalu" },
    { code: "UG", label: "Uganda" },
    { code: "UA", label: "Ukraine" },
    { code: "AE", label: "United Arab Emirates" },
    { code: "GB", label: "United Kingdom of Great Britain and Northern Ireland" },
    { code: "UM", label: "United States Minor Outlying Islands" },
    { code: "US", label: "United States of America" },
    { code: "UY", label: "Uruguay" },
    { code: "UZ", label: "Uzbekistan" },
    { code: "VU", label: "Vanuatu" },
    { code: "VE", label: "Venezuela (Bolivarian Republic of)" },
    { code: "VN", label: "Viet Nam" },
    { code: "VG", label: "Virgin Islands (British)" },
    { code: "VI", label: "Virgin Islands (U.S.)" },
    { code: "WF", label: "Wallis and Futuna" },
    { code: "EH", label: "Western Sahara" },
    { code: "YE", label: "Yemen" },
    { code: "ZM", label: "Zambia" },
    { code: "ZW", label: "Zimbabwe" }
  ];
  const countryCodes = countryCodeOptions.map(opt => opt.code);

  // Field validation logic
  const validateField = (name: string, value: string) => {
    switch (name) {
      case "firstName":
      case "lastName":
        if (!value.trim()) return "Required";
        if (!/^[a-zA-Z\s'-]+$/.test(value)) return "Invalid name";
        return "";
      case "username":
        if (!value.trim()) return "Required";
        if (!/^[a-zA-Z0-9_.-]+$/.test(value)) return "Invalid username";
        return "";
      case "email":
        if (!value.trim()) return "Required";
        if (!/^\S+@\S+\.\S+$/.test(value)) return "Invalid email";
        return "";
      case "phone":
        if (!value.trim()) return "Required";
        if (!/^\+?[0-9\s-]{7,15}$/.test(value)) return "Invalid phone number";
        return "";
      case "billingAddress":
      case "billingCity":
      case "billingState":
      case "billingZip":
        if (!value.trim()) return "Required";
        return "";
      case "billingCountry":
        if (!value.trim()) return "Required";
        if (!countryCodes.includes(value)) return "Invalid country code";
        return "";
      case "cardNumber":
        if (!value.trim()) return "Required";
        if (!/^\d{12,19}$/.test(value.replace(/\s/g, "")))
          return "Invalid card number";
        return "";
      case "amount":
        if (!value.trim()) return "Required";
        if (isNaN(Number(value)) || Number(value) <= 0)
          return "Invalid amount";
        return "";
      case "ip":
        if (!value.trim()) return "Required";
        if (!/^([0-9]{1,3}\.){3}[0-9]{1,3}$/.test(value))
          return "Invalid IP address";
        return "";
      default:
        return "";
    }
  };

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Handle field change with validation
  const handleFieldChange =
    (form: any, setForm: any) =>
      (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setForm((prev: any) => ({ ...prev, [name]: value }));
        setFormErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
      };

  // Validate all fields in the current step
  const validateStep = () => {
    const fields = steps[step - 1].fields;
    let valid = true;
    let errors: Record<string, string> = {};
    fields.forEach((field) => {
      const value = field.value;
      const err = validateField(field.name, value);
      if (err) valid = false;
      errors[field.name] = err;
    });
    setFormErrors(errors);
    return valid;
  };

  // Get user's IP address automatically
  useEffect(() => {
    fetch("https://api.ipify.org?format=json")
      .then((response) => response.json())
      .then((data) => {
        const ip = data.ip;
        setUserForm((prev) => ({ ...prev, ip }));
        setCardForm((prev) => ({ ...prev, ip }));
        setAddressForm((prev) => ({ ...prev, ip }));
        setNetworkForm((prev) => ({ ...prev, ip }));
      })
      .catch((err) => console.log("Could not fetch IP:", err));
  }, []);

  // Real FraudLabs Pro API Call
  const callFraudLabsProAPI = async (
    data: Record<string, any>,
    endpoint = "screen"
  ) => {
    if (!apiKey) {
      throw new Error("Please enter your FraudLabs Pro API key");
    }

    setLoading(true);
    setError(null);

    try {
      // Send to backend route instead of direct API call
      const response = await fetch("/api/fraud", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          endpoint,
          data: { ...data, key: apiKey },
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(
          errData.error ||
          `API Error: ${response.status} ${response.statusText}`
        );
      }

      const result = await response.json();
      if (result.error) {
        throw new Error(result.error);
      }

      setResults(result);
      // Check for anonymous network
      if (result.ip_geolocation?.is_proxy === true) {
        setPopupData({
          type: "anonymous",
          ip: result.ip_geolocation.ip,
          location: `${result.ip_geolocation.city}, ${result.ip_geolocation.country_name}`,
          isp: result.ip_geolocation.isp_name,
          usageType: result.ip_geolocation.usage_type?.join(", "),
        });
        setShowDeniedPopup(true);
      }
      // Check for high fraud risk
      if (
        result.fraudlabspro_status === "REJECT" ||
        result.fraudlabspro_score >= 75
      ) {
        const reasons: string[] = [];
        if (result.ip_geolocation?.is_in_blacklist)
          reasons.push("IP in blacklist");
        if (result.email_address?.is_disposable)
          reasons.push("Disposable email detected");
        if (result.email_address?.is_in_blacklist)
          reasons.push("Email in blacklist");
        if (result.phone_number?.is_disposable)
          reasons.push("Disposable phone detected");
        if (result.credit_card?.is_in_blacklist)
          reasons.push("Credit card in blacklist");
        if (result.username?.is_high_risk) reasons.push("High-risk username");
        setPopupData({
          type: "malicious",
          score: result.fraudlabspro_score,
          status: result.fraudlabspro_status,
          transactionId: result.fraudlabspro_id,
          reasons,
        });
        setShowMaliciousPopup(true);
      }
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Handle User Form Validation
  const handleUserValidation = async () => {
    try {
      const apiData = {
        ip: userForm.ip,
        email: userForm.email,
        phone: userForm.phone,
        first_name: userForm.firstName,
        last_name: userForm.lastName,
        username: userForm.username,
        user_order_id: `USER-${Date.now()}`,
      };
      return await callFraudLabsProAPI(apiData);
    } catch (err) {
      console.error("User validation failed:", err);
    }
  };

  // Handle Credit Card Validation
  const handleCardValidation = async () => {
    try {
      const apiData = {
        ip: cardForm.ip,
        email: cardForm.email,
        card: cardForm.cardNumber,
        user_order_id: cardForm.orderId || `CC-${Date.now()}`,
        amount: cardForm.amount,
        currency: cardForm.currency,
        first_name: cardForm.firstName,
        last_name: cardForm.lastName,
      };
      return await callFraudLabsProAPI(apiData);
    } catch (err) {
      console.error("Card validation failed:", err);
    }
  };

  // Handle Address Validation
  const handleAddressValidation = async () => {
    try {
      const apiData = {
        ip: addressForm.ip,
        email: addressForm.email,
        bill_addr: addressForm.billingAddress,
        bill_city: addressForm.billingCity,
        bill_state: addressForm.billingState,
        bill_country: addressForm.billingCountry,
        bill_zip_code: addressForm.billingZip,
        ship_addr: addressForm.shippingAddress,
        ship_city: addressForm.shippingCity,
        ship_state: addressForm.shippingState,
        ship_country: addressForm.shippingCountry,
        ship_zip_code: addressForm.shippingZip,
        user_order_id: `ADDR-${Date.now()}`,
      };
      return await callFraudLabsProAPI(apiData);
    } catch (err) {
      console.error("Address validation failed:", err);
    }
  };

  // Check Network Anonymity
  const checkNetworkAnonymity = async () => {
    try {
      const apiData = {
        ip: networkForm.ip,
        email: networkForm.email,
        user_order_id: `NET-${Date.now()}`,
      };
      return await callFraudLabsProAPI(apiData);
    } catch (err) {
      console.error("Network check failed:", err);
    }
  };

  // Velocity Validation Handler
  const handleVelocityValidation = async () => {
    try {
      const apiData = {
        ip: userForm.ip,
        email: userForm.email,
        user_order_id: `VEL-${Date.now()}`,
      };
      await callFraudLabsProAPI(apiData, "velocity");
    } catch (err) {
      console.error("Velocity validation failed:", err);
    }
  };

  // Fix implicit any for handleInputChange
  const handleInputChange =
    <T extends object>(
      form: T,
      setForm: React.Dispatch<React.SetStateAction<T>>
    ) =>
      (
        e: React.ChangeEvent<
          HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >
      ) => {
        setForm((prev) => ({
          ...prev,
          [e.target.name]: e.target.value,
        }));
      };

  // Fix implicit any for getStatusColor and getStatusIcon
  const getStatusColor = (status: string) => {
    switch (status) {
      case "APPROVE":
        return "text-green-600 bg-green-100";
      case "REVIEW":
        return "text-yellow-600 bg-yellow-100";
      case "REJECT":
        return "text-red-600 bg-red-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "APPROVE":
        return <CheckCircle className="w-4 h-4" />;
      case "REVIEW":
        return <Eye className="w-4 h-4" />;
      case "REJECT":
        return <XCircle className="w-4 h-4" />;
      default:
        return <AlertTriangle className="w-4 h-4" />;
    }
  };

  // Animation helpers
  const fadeIn =
    "transition-all duration-500 ease-in-out opacity-100 translate-y-0";
  const fadeOut = "opacity-0 translate-y-4";

  // Helper for step animation

  // Stepper steps and instructions
  const steps = [
    {
      title: "User Details",
      description: "Enter your basic information to begin fraud screening.",
      fields: [
        {
          name: "firstName",
          label: "First Name",
          type: "text",
          value: userForm.firstName,
          onChange: handleInputChange(userForm, setUserForm),
        },
        {
          name: "lastName",
          label: "Last Name",
          type: "text",
          value: userForm.lastName,
          onChange: handleInputChange(userForm, setUserForm),
        },
        {
          name: "username",
          label: "Username",
          type: "text",
          value: userForm.username,
          onChange: handleInputChange(userForm, setUserForm),
        },
        {
          name: "email",
          label: "Email",
          type: "email",
          value: userForm.email,
          onChange: handleInputChange(userForm, setUserForm),
        },
      ],
    },
    {
      title: "Address Details",
      description: "Provide your billing address for verification.",
      fields: [
        {
          name: "billingAddress",
          label: "Billing Address",
          type: "text",
          value: addressForm.billingAddress,
          onChange: handleInputChange(addressForm, setAddressForm),
        },
        {
          name: "billingCity",
          label: "Billing City",
          type: "text",
          value: addressForm.billingCity,
          onChange: handleInputChange(addressForm, setAddressForm),
        },
        {
          name: "billingState",
          label: "Billing State",
          type: "text",
          value: addressForm.billingState,
          onChange: handleInputChange(addressForm, setAddressForm),
        },
        {
          name: "billingCountry",
          label: "Billing Country",
          type: "text",
          value: addressForm.billingCountry,
          onChange: handleInputChange(addressForm, setAddressForm),
        },
        {
          name: "billingZip",
          label: "Billing Zip",
          type: "text",
          value: addressForm.billingZip,
          onChange: handleInputChange(addressForm, setAddressForm),
        },
      ],
    },
    {
      title: "Credit Card Details",
      description: "Enter your card details for fraud analysis.",
      fields: [
        {
          name: "cardNumber",
          label: "Credit Card Number",
          type: "text",
          value: cardForm.cardNumber,
          onChange: handleInputChange(cardForm, setCardForm),
        },
        {
          name: "amount",
          label: "Amount",
          type: "number",
          value: cardForm.amount,
          onChange: handleInputChange(cardForm, setCardForm),
        },
      ],
    },
    {
      title: "Network Anonymity Check",
      description: "Check if your network is anonymous or suspicious.",
      fields: [
        {
          name: "ip",
          label: "IP Address",
          type: "text",
          value: networkForm.ip,
          onChange: handleInputChange(networkForm, setNetworkForm),
        },
        {
          name: "email",
          label: "Email (optional)",
          type: "email",
          value: networkForm.email,
          onChange: handleInputChange(networkForm, setNetworkForm),
        },
      ],
    },
  ];

  // Unified submit handler for each step
  const handleStepSubmit = async () => {
    if (!validateStep()) return;
    setButtonLoading(true);
    try {
      let res;
      if (step === 1) {
        res = await handleUserValidation();
      } else if (step === 2) {
        res = await handleAddressValidation();
      } else if (step === 3) {
        res = await handleCardValidation();
      } else if (step === 4) {
        res = await checkNetworkAnonymity();
      }
      setResults(res);
    } finally {
      setButtonLoading(false);
    }
  };

  // Continue to next step manually
  const handleContinue = () => {
    setResults(null);
    setStep((prev) => Math.min(prev + 1, steps.length));
  };

  // Add header with logo and app title
  return (
    <>
      {/* Modals for network anonymity and malicious activity detection */}
      {showDeniedPopup && popupData?.type === "anonymous" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
          <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full text-zinc-900 relative animate-fadeIn">
            <button
              className="absolute top-3 right-3 text-zinc-400 hover:text-zinc-700"
              onClick={() => setShowDeniedPopup(false)}
              aria-label="Close"
            >
              <XCircle className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="w-7 h-7 text-red-500" />
              <h3 className="text-lg font-semibold text-zinc-900">
                Anonymous Network Detected
              </h3>
            </div>
            <p className="text-sm mb-4 text-zinc-700">
              Your network appears to be using a proxy or anonymizer. This may
              indicate suspicious activity and is not allowed for this transaction.
            </p>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-500">IP Address:</span>
                <span className="font-medium">{popupData.ip}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Location:</span>
                <span>{popupData.location}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">ISP:</span>
                <span>{popupData.isp}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Usage Type:</span>
                <span>{popupData.usageType}</span>
              </div>
            </div>
            <button
              className="w-full h-10 mt-6 bg-zinc-900 hover:bg-zinc-800 text-white py-2 rounded-md font-normal transition-all duration-200 text-sm flex items-center justify-center"
              onClick={() => setShowDeniedPopup(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}
      {showMaliciousPopup && popupData?.type === "malicious" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
          <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full text-zinc-900 relative animate-fadeIn">
            <button
              className="absolute top-3 right-3 text-zinc-400 hover:text-zinc-700"
              onClick={() => setShowMaliciousPopup(false)}
              aria-label="Close"
            >
              <XCircle className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="w-7 h-7 text-red-500" />
              <h3 className="text-lg font-semibold text-zinc-900">
                Anonymous Network Detected
              </h3>
            </div>
            <p className="text-sm mb-4 text-zinc-700">
              Your network appears to be using a proxy, VPN, or anonymizer. This may indicate suspicious or malicious activity and is not allowed for this transaction.
            </p>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-500">Fraud Score:</span>
                <span className="font-medium">{popupData.score}/100</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Status:</span>
                <span>{popupData.status}</span>
              </div>
              {popupData.reasons.length > 0 && (
                <div className="mt-2">
                  <span className="text-zinc-500">Reasons:</span>
                  <ul className="list-disc ml-5 text-zinc-700">
                    {popupData.reasons.map((reason, idx) => (
                      <li key={idx}>{reason}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <button
              className="w-full h-10 mt-6 bg-zinc-900 hover:bg-zinc-800 text-white py-2 rounded-md font-normal transition-all duration-200 text-sm flex items-center justify-center"
              onClick={() => setShowMaliciousPopup(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}
      <header
        className="w-full fixed top-0 left-0 flex items-center gap-4 px-8 py-3 bg-white border-b border-zinc-100 z-50"
        style={{ height: "56px" }}
      >

        <h1 className="text-xl font-normal text-zinc-900 tracking-tight">
          Fraud Detection
        </h1>
      </header>
      <div
        className="min-h-screen flex items-center justify-center"
        style={{
          backgroundColor: "#ffffff",
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg width='6' height='6' viewBox='0 0 6 6' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%239f9f9f' fill-opacity='0.26' fill-rule='evenodd'%3E%3Cpath d='M5 0h1L0 6V5zM6 5v1H5z'/%3E%3C/g%3E%3C/svg%3E\")",
          paddingTop: "56px",
        }}
      >
        <div
          className="w-full max-w-4xl mx-auto bg-white rounded-lg shadow-lg flex overflow-hidden animate-fadeIn"
          style={{ marginTop: "0" }}
        >
          {/* Left: Form Only */}
          <div
            className="w-1/2 p-8 flex flex-col justify-center text-zinc-100"
            style={{
              background: "linear-gradient(to right, #434343, #000000)",
            }}
          >
            <div className="mb-6">
              <h2 className="text-lg font-normal mb-1 text-zinc-100 font-display tracking-tight">
                {steps[step - 1].title}
              </h2>
              <p className="text-sm mb-4 text-zinc-300 font-light">
                {steps[step - 1].description}
              </p>
            </div>
            <form
              className="space-y-4 flex flex-col flex-1 justify-between"
              onSubmit={(e) => {
                e.preventDefault();
                handleStepSubmit();
              }}
            >
              <div className="space-y-4">
                {steps[step - 1].fields.map((field) => (
                  <div key={field.name}>
                    <label className="block text-xs font-normal mb-1 text-zinc-200">
                      {field.label}
                    </label>
                    {field.name === "billingCountry" ? (
                      <select
                        name="billingCountry"
                        value={field.value}
                        onChange={handleFieldChange(addressForm, setAddressForm)}
                        className="w-full px-3 py-2 rounded-md bg-zinc-50 text-zinc-900 border border-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm font-light transition-all duration-200"
                      >
                        <option value="">Select Country Code</option>
                        {countryCodeOptions.map((opt) => (
                          <option key={opt.code} value={opt.code}>
                            {opt.label} ({opt.code})
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type={field.type}
                        name={field.name}
                        value={field.value}
                        onChange={handleFieldChange(
                          step === 1 ? userForm : step === 2 ? addressForm : step === 3 ? cardForm : networkForm,
                          step === 1 ? setUserForm : step === 2 ? setAddressForm : step === 3 ? setCardForm : setNetworkForm
                        )}
                        className="w-full px-3 py-2 rounded-md bg-zinc-50 text-zinc-900 border border-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm font-light transition-all duration-200 placeholder-zinc-500"
                      />
                    )}
                    {formErrors[field.name] && (
                      <span className="text-xs text-red-400 mt-1 block">
                        {formErrors[field.name]}
                      </span>
                    )}
                  </div>
                ))}
              </div>
              <div className="flex gap-2 mt-6 items-end">
                {step !== 1 && (
                  <button
                    type="button"
                    onClick={() => setStep(step - 1)}
                    disabled={buttonLoading}
                    className="w-1/2 h-10 min-h-[40px] bg-zinc-800 text-zinc-200 py-2 rounded-md font-normal hover:bg-zinc-700 transition-all duration-200 text-sm border border-zinc-700 flex items-center justify-center"
                  >
                    Back
                  </button>
                )}
                <button
                  type="submit"
                  disabled={buttonLoading}
                  className={step !== 1 ? "w-1/2 h-10 min-h-[40px] bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-md font-normal transition-all duration-200 flex items-center justify-center gap-2 text-sm" : "w-full h-10 min-h-[40px] bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-md font-normal transition-all duration-200 flex items-center justify-center gap-2 text-sm"}
                >
                  {buttonLoading ? (
                    <span className="animate-spin inline-block w-4 h-4 border-2 border-t-2 border-white rounded-full"></span>
                  ) : step < 4 ? (
                    "Submit & Check"
                  ) : (
                    "Submit & Check"
                  )}
                </button>
              </div>
            </form>
          </div>
          {/* Right: Enhanced Review/Results */}
          <div className="w-1/2 bg-white p-8 flex flex-col justify-center text-zinc-900 relative">
            {results ? (
              <div className="flex flex-col h-full">
                <h3 className="text-base font-normal mb-4 text-zinc-800 font-display">
                  Review & Results
                </h3>
                <div className="space-y-5 flex-1">
                  {/* Overall Score */}
                  <div className="bg-white rounded-lg border border-zinc-200 p-3 mb-3">
                    <h4 className="text-sm font-normal mb-2 text-zinc-800">
                      Fraud Analysis Results
                    </h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-600 text-xs">
                          Risk Score:
                        </span>
                        <div className="flex items-center gap-2">
                          <div className="w-28 bg-zinc-100 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${results.fraudlabspro_score >= 75
                                  ? "bg-red-500"
                                  : results.fraudlabspro_score >= 50
                                    ? "bg-yellow-500"
                                    : "bg-green-500"
                                }`}
                              style={{
                                width: `${results.fraudlabspro_score}%`,
                              }}
                            ></div>
                          </div>
                          <span className="font-normal text-xs text-zinc-800">
                            {results.fraudlabspro_score}/100
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-600 text-xs">
                          Recommendation:
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-normal ${getStatusColor(
                            results.fraudlabspro_status
                          )}`}
                        >
                          {getStatusIcon(results.fraudlabspro_status)}
                          {results.fraudlabspro_status}
                        </span>
                      </div>
                    </div>
                  </div>
                  {/* Step-specific review info */}
                  <div className="space-y-3">
                    {/* Consistent font size for all review boxes */}
                    {step === 1 && results.email_address && (
                      <div className="rounded-lg border border-zinc-200 p-3 mb-3 bg-transparent text-xs">
                        <div className="flex items-center gap-2 mb-2">
                          <Mail className="w-5 h-5 text-green-400" />
                          <h4 className="font-normal text-zinc-800">
                            Email Validation
                          </h4>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span className="text-gray-400">
                                Is Free Email:
                              </span>
                              <span
                                className={
                                  results.email_address.is_free
                                    ? "text-yellow-400"
                                    : "text-green-400"
                                }
                              >
                                {results.email_address.is_free ? "Yes" : "No"}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-400">
                                Is Disposable:
                              </span>
                              <span
                                className={
                                  results.email_address.is_disposable
                                    ? "text-red-400 font-medium"
                                    : "text-green-400"
                                }
                              >
                                {results.email_address.is_disposable
                                  ? "Yes"
                                  : "No"}
                              </span>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span className="text-gray-400">
                                Domain Exists:
                              </span>
                              <span
                                className={
                                  results.email_address.is_domain_exist
                                    ? "text-green-400"
                                    : "text-red-400"
                                }
                              >
                                {results.email_address.is_domain_exist
                                  ? "Yes"
                                  : "No"}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-400">
                                In Blacklist:
                              </span>
                              <span
                                className={
                                  results.email_address.is_in_blacklist
                                    ? "text-red-400 font-medium"
                                    : "text-green-400"
                                }
                              >
                                {results.email_address.is_in_blacklist
                                  ? "Yes"
                                  : "No"}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                    {step === 2 && results.ip_geolocation && (
                      <div className="rounded-lg border border-zinc-200 p-3 mb-3 bg-transparent text-xs">
                        <div className="flex items-center gap-2 mb-2">
                          <Globe className="w-5 h-5 text-green-400" />
                          <h4 className="font-normal text-zinc-800">
                            IP Geolocation & Proxy Detection
                          </h4>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span className="text-gray-400">IP Address:</span>
                              <span className="font-medium text-gray-100">
                                {results.ip_geolocation.ip}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-400">Location:</span>
                              <span className="text-gray-100">
                                {results.ip_geolocation.city},{" "}
                                {results.ip_geolocation.country_name}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-400">ISP:</span>
                              <span className="text-gray-100">
                                {results.ip_geolocation.isp_name}
                              </span>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span className="text-gray-400">Is Proxy:</span>
                              <span
                                className={
                                  results.ip_geolocation.is_proxy
                                    ? "text-red-400 font-medium"
                                    : "text-green-400"
                                }
                              >
                                {results.ip_geolocation.is_proxy ? "Yes" : "No"}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-400">
                                In Blacklist:
                              </span>
                              <span
                                className={
                                  results.ip_geolocation.is_in_blacklist
                                    ? "text-red-400 font-medium"
                                    : "text-green-400"
                                }
                              >
                                {results.ip_geolocation.is_in_blacklist
                                  ? "Yes"
                                  : "No"}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-400">Usage Type:</span>
                              <span className="text-xs text-gray-100">
                                {results.ip_geolocation.usage_type?.join(", ")}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                    {step === 3 && results.credit_card && (
                      <div className="rounded-lg border border-zinc-200 p-3 mb-3 bg-transparent text-xs">
                        <div className="flex items-center gap-2 mb-2">
                          <CreditCard className="w-5 h-5 text-green-400" />
                          <h4 className="font-normal text-zinc-800">
                            Credit Card Details
                          </h4>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span className="text-gray-400">Brand:</span>
                              <span className="font-medium text-gray-100">
                                {results.credit_card.card_brand || "N/A"}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-400">Type:</span>
                              <span className="text-gray-100">
                                {results.credit_card.card_type || "N/A"}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-400">
                                Issuing Bank:
                              </span>
                              <span className="text-gray-100">
                                {results.credit_card.card_issuing_bank || "N/A"}
                              </span>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span className="text-gray-400">Country:</span>
                              <span className="text-gray-100">
                                {results.credit_card.card_issuing_country ||
                                  "N/A"}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-400">Is Prepaid:</span>
                              <span
                                className={
                                  results.credit_card.is_prepaid
                                    ? "text-yellow-400"
                                    : "text-green-400"
                                }
                              >
                                {results.credit_card.is_prepaid ? "Yes" : "No"}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-400">
                                In Blacklist:
                              </span>
                              <span
                                className={
                                  results.credit_card.is_in_blacklist
                                    ? "text-red-400 font-medium"
                                    : "text-green-400"
                                }
                              >
                                {results.credit_card.is_in_blacklist
                                  ? "Yes"
                                  : "No"}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                {/* Continue/Close button bottom aligned */}
                <div className="mt-auto">
                  {step < steps.length && (
                    <button
                      type="button"
                      onClick={handleContinue}
                      className="w-full h-10 min-h-[40px] mt-3 bg-zinc-900 hover:bg-zinc-800 text-white py-2 rounded-md font-normal transition-all duration-200 text-sm flex items-center justify-center"
                    >
                      Next
                    </button>
                  )}
                  {step === steps.length && (
                    <button
                      onClick={() => setResults(null)}
                      className="w-full h-10 min-h-[40px] mt-3 bg-zinc-100 text-zinc-800 py-2 rounded-md font-normal hover:bg-zinc-200 transition-all duration-200 text-sm flex items-center justify-center"
                    >
                      Close
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-col h-full justify-between">
                <div>
                  <h3 className="text-base font-normal mb-4 text-zinc-800 font-display">
                    Review & Results
                  </h3>
                  <p className="text-zinc-600 text-sm">
                    Fill out the form on the left and submit to see your fraud
                    analysis results here.
                  </p>
                </div>
                <div className="mt-auto"></div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default neoBankFraudPOC;
