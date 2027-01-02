import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  BriefcaseBusiness,
  Eye,
  EyeOff,
  ImagePlus,
  X,
  Clock3,
  CalendarDays,
  Save,
  Pencil,
  Star,
} from "lucide-react";

import {
  createFixService,
  getFixCategories,
  getMyProfessionalHours,
  getMyProfessionalServices,
  saveMyProfessionalHours,
  updateFixService,
} from "../lib/marketplace";

import {
  uploadUserImage,
  uploadMultipleUserImages,
} from "../lib/uploads";

import NigeriaLocationFields, {
  type NigeriaLocationValue,
} from "../components/NigeriaLocationFields";

import type {
  FixProfessionalHours,
  FixService,
  FixServiceCategory,
} from "../types/marketplace";

const emptyLocation: NigeriaLocationValue = {
  location_state: "",
  location_lga: "",
  location_area: "",
  street_address: "",
  gps_latitude: null,
  gps_longitude: null,
  location_sharing_enabled: false,
};

const fallbackCategories = [
  "Electrician",
  "Plumbing",
  "Mechanic",
  "Carpentry",
  "Welding",
  "Cleaning",
  "Painting",
  "Legal",
  "Catering",
  "Fashion",
  "Technology",
  "General services",
];

const weekdays = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

type ServiceForm = {
  title: string;
  description: string;
  category: string;
  location: string;
  price: string;
  price_type: "fixed" | "hourly" | "quote";
  minimum_duration_hours: string;
  maximum_duration_hours: string;
};

const initialForm: ServiceForm = {
  title: "",
  description: "",
  category: "General services",
  location: "",
  price: "",
  price_type: "quote",
  minimum_duration_hours: "1",
  maximum_duration_hours: "24",
};

function defaultWeeklyHours(): FixProfessionalHours[] {
  return weekdays.map((_, weekday) => ({
    weekday,
    opens_at: "09:00",
    closes_at: "17:00",
    is_available: false,
  }));
}

function normalizeTime(value: string) {
  return value.length === 5 ? `${value}:00` : value;
}

export default function ProfessionalServicesPage() {
  const coverRef = useRef<HTMLInputElement>(null);
  const portfolioRef = useRef<HTMLInputElement>(null);

  const [services, setServices] = useState<FixService[]>([]);
  const [categories, setCategories] = useState<FixServiceCategory[]>([]);

  const [form, setForm] = useState<ServiceForm>(initialForm);
  const [location, setLocation] =
    useState<NigeriaLocationValue>(emptyLocation);

  const [coverUrl, setCoverUrl] = useState("");
  const [portfolioUrls, setPortfolioUrls] = useState<string[]>([]);

  const [hours, setHours] = useState<FixProfessionalHours[]>(
    defaultWeeklyHours()
  );

  const [editingId, setEditingId] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [hoursBusy, setHoursBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadServices() {
    try {
      setServices(await getMyProfessionalServices());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load services."
      );
    }
  }

  async function loadSettings() {
    setLoading(true);
    setError("");

    try {
      const [serviceRows, categoryRows, savedHours] = await Promise.all([
        getMyProfessionalServices(),
        getFixCategories(),
        getMyProfessionalHours(),
      ]);

      setServices(serviceRows);
      setCategories(categoryRows);

      const base = defaultWeeklyHours();

      for (const saved of savedHours) {
        const index = base.findIndex(
          (item) => item.weekday === saved.weekday
        );

        if (index >= 0) {
          base[index] = {
            ...saved,
            opens_at: saved.opens_at.slice(0, 5),
            closes_at: saved.closes_at.slice(0, 5),
          };
        }
      }

      setHours(base);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load professional settings."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadSettings();
  }, []);

  const categoryNames = categories.length
    ? categories.map((item) => item.name)
    : fallbackCategories;

  async function selectCover(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError("");

    try {
      const url = await uploadUserImage(file, "professional-services");
      setCoverUrl(url);
      setNotice("Service cover photo uploaded.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Cover upload failed."
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function selectPortfolio(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    setUploading(true);
    setError("");

    try {
      const urls = await uploadMultipleUserImages(
        files,
        "professional-portfolio"
      );

      setPortfolioUrls((current) =>
        [...current, ...urls].slice(0, 8)
      );

      setNotice(`${urls.length} work sample photo(s) uploaded.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Portfolio upload failed."
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  function resetForm() {
    setForm(initialForm);
    setLocation(emptyLocation);
    setCoverUrl("");
    setPortfolioUrls([]);
    setEditingId("");
    setShowForm(false);
  }

  function startEditing(service: FixService) {
    setEditingId(service.id);

    setForm({
      title: service.title,
      description: service.description,
      category: service.category,
      location: service.location,
      price: service.price == null ? "" : String(service.price),
      price_type: service.price_type,
      minimum_duration_hours: String(
        service.minimum_duration_hours ?? 1
      ),
      maximum_duration_hours: String(
        service.maximum_duration_hours ?? 24
      ),
    });

    setLocation({
      location_state: service.location_state ?? "",
      location_lga: service.location_lga ?? "",
      location_area: service.location_area ?? "",
      street_address: service.street_address ?? "",
      gps_latitude: service.gps_latitude ?? null,
      gps_longitude: service.gps_longitude ?? null,
      location_sharing_enabled:
        service.location_sharing_enabled ?? false,
    });

    setCoverUrl(service.image_url ?? "");
    setPortfolioUrls(service.work_sample_urls ?? []);
    setShowForm(true);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (
      !location.location_state ||
      !location.location_lga ||
      !location.street_address.trim()
    ) {
      setError("Complete your state, LGA and street address.");
      return;
    }

    if (
      form.price_type !== "quote" &&
      (!form.price || Number(form.price) <= 0)
    ) {
      setError("Enter a valid service price.");
      return;
    }

    const minimum = Number(form.minimum_duration_hours);
    const maximum = Number(form.maximum_duration_hours);

    if (
      !Number.isFinite(minimum) ||
      !Number.isFinite(maximum) ||
      minimum < 0.5 ||
      maximum > 24 ||
      maximum < minimum
    ) {
      setError("Set a valid work duration between 0.5 and 24 hours.");
      return;
    }

    setBusy(true);

    const serviceInput = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category.trim(),
      location: [
        location.location_area,
        location.location_lga,
        location.location_state,
      ]
        .filter(Boolean)
        .join(", "),

      location_state: location.location_state,
      location_lga: location.location_lga,
      location_area: location.location_area,
      street_address: location.street_address,
      location_sharing_enabled: location.location_sharing_enabled,

      gps_latitude: location.gps_latitude,
      gps_longitude: location.gps_longitude,

      price:
        form.price_type === "quote" ? null : Number(form.price),
      price_type: form.price_type,

      minimum_duration_hours: minimum,
      maximum_duration_hours: maximum,

      image_url: coverUrl || null,
      work_sample_urls: portfolioUrls,
    } as const;

    try {
      if (editingId) {
        await updateFixService(editingId, serviceInput);
        setNotice("Your service listing has been updated.");
      } else {
        await createFixService(serviceInput);
        setNotice(
          "Your service has been submitted for admin review. It will appear publicly after approval."
        );
      }

      resetForm();
      await loadServices();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save service."
      );
    } finally {
      setBusy(false);
    }
  }

  async function toggleService(service: FixService) {
    setError("");
    setNotice("");

    if (
      service.verification_status !== "approved" &&
      !service.is_active
    ) {
      setError(
        "This listing must be approved by AFRINET before it can be activated."
      );
      return;
    }

    try {
      await updateFixService(service.id, {
        is_active: !service.is_active,
      });

      setServices((previous) =>
        previous.map((item) =>
          item.id === service.id
            ? { ...item, is_active: !service.is_active }
            : item
        )
      );

      setNotice(
        service.is_active
          ? "Your listing is now hidden."
          : "Your listing is active again."
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update listing."
      );
    }
  }

  function updateHour(
    weekday: number,
    field: keyof FixProfessionalHours,
    value: string | boolean
  ) {
    setHours((previous) =>
      previous.map((item) =>
        item.weekday === weekday
          ? { ...item, [field]: value }
          : item
      )
    );
  }

  async function saveAvailability() {
    setHoursBusy(true);
    setError("");
    setNotice("");

    try {
      const payload = hours.map((item) => ({
        weekday: item.weekday,
        opens_at: normalizeTime(item.opens_at),
        closes_at: normalizeTime(item.closes_at),
        is_available: item.is_available,
      }));

      await saveMyProfessionalHours(payload);

      setNotice(
        "Your weekly availability has been saved. Customers can now see your working days and hours."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not save your weekly availability."
      );
    } finally {
      setHoursBusy(false);
    }
  }

  return (
    <main className="professional-services-page fix-pro-management">
      <style>{`
        .fix-pro-management {
          max-width: 900px;
          margin: 0 auto;
          padding-bottom: 100px;
        }
        .fix-pro-management .section-heading {
          align-items: center;
          gap: 14px;
          flex-wrap: wrap;
        }
        .fix-pro-panel {
          margin: 16px 0;
          padding: 17px;
          border: 1px solid #72519b66;
          border-radius: 19px;
          background: linear-gradient(145deg,#1c1429,#110c19);
          box-shadow: 0 12px 35px #0002;
        }
        .fix-pro-panel-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          margin-bottom: 14px;
        }
        .fix-pro-panel-heading h2 {
          margin: 4px 0;
          color: #f7f0ff;
          font-size: 16px;
          font-weight: 950;
        }
        .fix-pro-panel-heading p {
          margin: 4px 0 0;
          color: #ad9fbd;
          font-size: 11px;
          line-height: 1.5;
        }
        .fix-pro-panel-icon {
          width: 40px;
          height: 40px;
          display: grid;
          place-items: center;
          border-radius: 13px;
          background: #352348;
          color: #c4f66a;
          flex: 0 0 auto;
        }
        .fix-pro-hours-list {
          display: grid;
          gap: 9px;
        }
        .fix-pro-hour-row {
          display: grid;
          grid-template-columns: minmax(100px,1fr) minmax(100px,1fr) minmax(100px,1fr) auto;
          align-items: center;
          gap: 9px;
          padding: 10px;
          border: 1px solid #49365d;
          border-radius: 12px;
          background: #171020;
        }
        .fix-pro-day {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #eee5f8;
          font-size: 11px;
          font-weight: 850;
        }
        .fix-pro-day input {
          accent-color: #a3e635;
          width: 16px;
          height: 16px;
        }
        .fix-pro-hour-row label {
          display: grid;
          gap: 5px;
          color: #a99ab9;
          font-size: 9px;
          font-weight: 800;
        }
        .fix-pro-hour-row input[type="time"] {
          width: 100%;
          box-sizing: border-box;
          min-height: 37px;
          border: 1px solid #604477;
          border-radius: 9px;
          padding: 7px;
          background: #100b18;
          color: #fff;
          color-scheme: dark;
          font: inherit;
          font-size: 11px;
        }
        .fix-pro-hour-row input:disabled {
          opacity: .35;
        }
        .fix-pro-save {
          display: inline-flex;
          justify-content: center;
          align-items: center;
          gap: 8px;
          min-height: 43px;
          margin-top: 13px;
          border: 0;
          border-radius: 12px;
          padding: 10px 15px;
          background: linear-gradient(100deg,#a3e635,#d0ff83);
          color: #17210a;
          font-size: 11px;
          font-weight: 950;
        }
        .fix-pro-save:disabled {
          opacity: .55;
        }
        .fix-pro-form {
          display: grid;
          gap: 12px;
        }
        .fix-pro-form label {
          display: grid;
          gap: 6px;
          color: #e8def4;
          font-size: 11px;
          font-weight: 850;
        }
        .fix-pro-form input,
        .fix-pro-form textarea,
        .fix-pro-form select {
          width: 100%;
          box-sizing: border-box;
          min-height: 43px;
          border: 1px solid #604477;
          border-radius: 11px;
          padding: 11px 12px;
          background: #100b18;
          color: #fff;
          color-scheme: dark;
          font: inherit;
          font-size: 12px;
          outline: none;
        }
        .fix-pro-form textarea {
          min-height: 95px;
          resize: vertical;
        }
        .fix-pro-form input:focus,
        .fix-pro-form textarea:focus,
        .fix-pro-form select:focus {
          border-color: #b18aff;
          box-shadow: 0 0 0 3px #9d72e522;
        }
        .fix-pro-grid {
          display: grid;
          grid-template-columns: repeat(2,minmax(0,1fr));
          gap: 11px;
        }
        .fix-pro-duration-note {
          padding: 11px;
          border-radius: 11px;
          background: #21172f;
          color: #cbbfda;
          font-size: 10px;
          line-height: 1.5;
        }
        .fix-pro-upload {
          padding: 13px;
          border: 1px dashed #72519b;
          border-radius: 13px;
          background: #171020;
        }
        .fix-pro-upload strong {
          color: #f0e8f9;
          font-size: 11px;
        }
        .fix-pro-upload p {
          margin: 5px 0 10px;
          color: #a99ab9;
          font-size: 10px;
        }
        .fix-pro-upload-button {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          border: 1px solid #72519b;
          border-radius: 10px;
          padding: 9px 11px;
          background: #302044;
          color: #f3eaff;
          font-size: 10px;
          font-weight: 850;
        }
        .fix-pro-cover-preview {
          display: block;
          width: 120px;
          height: 90px;
          margin-top: 10px;
          border-radius: 10px;
          object-fit: cover;
        }
        .fix-pro-gallery {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
          margin-top: 10px;
        }
        .fix-pro-gallery-item {
          position: relative;
          width: 70px;
          height: 70px;
        }
        .fix-pro-gallery-item img {
          width: 100%;
          height: 100%;
          border-radius: 10px;
          object-fit: cover;
        }
        .fix-pro-gallery-item button {
          position: absolute;
          top: -6px;
          right: -6px;
          width: 22px;
          height: 22px;
          display: grid;
          place-items: center;
          border: 0;
          border-radius: 50%;
          background: #8f3155;
          color: #fff;
        }
        .fix-pro-service-list {
          display: grid;
          gap: 11px;
        }
        .fix-pro-service-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          padding: 14px;
          border: 1px solid #5d4478;
          border-radius: 15px;
          background: #171020;
        }
        .fix-pro-service-item h3 {
          margin: 7px 0 4px;
          color: #fff;
          font-size: 13px;
        }
        .fix-pro-service-item p {
          margin: 0;
          color: #a99ab9;
          font-size: 10px;
        }
        .fix-pro-service-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
          margin-top: 8px;
        }
        .fix-pro-service-meta span {
          padding: 5px 7px;
          border-radius: 7px;
          background: #2b2039;
          color: #d8c7ec;
          font-size: 9px;
        }
        .fix-pro-status {
          display: inline-flex;
          padding: 5px 8px;
          border-radius: 999px;
          background: #3a2c19;
          color: #ffd78a;
          font-size: 9px;
          font-weight: 900;
        }
        .fix-pro-status.active {
          background: #1d3828;
          color: #bdf28e;
        }
        .fix-pro-actions {
          display: flex;
          flex-wrap: wrap;
          justify-content: flex-end;
          gap: 7px;
        }
        .fix-pro-actions a,
        .fix-pro-actions button {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          min-height: 34px;
          border: 1px solid #72519b;
          border-radius: 9px;
          padding: 7px 9px;
          background: #302044;
          color: #f3eaff;
          text-decoration: none;
          font-size: 9px;
          font-weight: 850;
        }
        .fix-pro-actions button {
          cursor: pointer;
        }
        .fix-pro-actions button.danger {
          border-color: #8a405b;
          background: #3a1d2b;
          color: #ffc5d4;
        }
        .fix-pro-message {
          margin: 12px 0;
          padding: 11px 13px;
          border-radius: 11px;
          font-size: 11px;
          line-height: 1.5;
        }
        .fix-pro-message.error {
          border: 1px solid #a94e6d;
          background: #351523;
          color: #ffdce7;
        }
        .fix-pro-message.success {
          border: 1px solid #668d42;
          background: #192719;
          color: #d8f3bd;
        }
        .fix-pro-submit {
          width: 100%;
          min-height: 46px;
          border: 0;
          border-radius: 12px;
          background: linear-gradient(100deg,#a3e635,#d0ff83);
          color: #17210a;
          font-size: 11px;
          font-weight: 950;
        }
        .fix-pro-submit:disabled {
          opacity: .55;
        }
        .fix-pro-empty {
          padding: 25px;
          border: 1px dashed #62487d;
          border-radius: 15px;
          color: #b8adc7;
          text-align: center;
          font-size: 11px;
        }
        @media(max-width:620px) {
          .fix-pro-hour-row {
            grid-template-columns: 1fr 1fr;
          }
          .fix-pro-day {
            grid-column: 1 / -1;
          }
          .fix-pro-service-item {
            align-items: flex-start;
            flex-direction: column;
          }
          .fix-pro-actions {
            justify-content: flex-start;
          }
        }
        @media(max-width:430px) {
          .fix-pro-panel { padding: 13px; }
          .fix-pro-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="section-heading">
        <div>
          <span className="section-kicker">PROFESSIONAL WORKSPACE</span>
          <h1>Services & availability</h1>
          <p className="auth-description">
            Manage your service listings, work duration and weekly schedule.
          </p>
        </div>

        <button
          className="primary-action"
          type="button"
          onClick={() => {
            if (showForm) resetForm();
            else {
              setEditingId("");
              setForm(initialForm);
              setLocation(emptyLocation);
              setCoverUrl("");
              setPortfolioUrls([]);
              setShowForm(true);
            }
          }}
        >
          <Plus size={17} />
          {showForm ? "Close form" : "Add service"}
        </button>
      </div>

      {error && (
        <p className="fix-pro-message error" role="alert">
          {error}
        </p>
      )}

      {notice && (
        <p className="fix-pro-message success" role="status">
          {notice}
        </p>
      )}

      <section className="fix-pro-panel">
        <div className="fix-pro-panel-heading">
          <div>
            <span className="section-kicker">WORK SCHEDULE</span>
            <h2>Weekly availability</h2>
            <p>
              Set the days and hours customers can request appointments.
              Times use Nigeria local time.
            </p>
          </div>
          <div className="fix-pro-panel-icon">
            <CalendarDays size={21} />
          </div>
        </div>

        <div className="fix-pro-hours-list">
          {hours.map((item) => (
            <div className="fix-pro-hour-row" key={item.weekday}>
              <label className="fix-pro-day">
                <input
                  type="checkbox"
                  checked={item.is_available}
                  onChange={(event) =>
                    updateHour(
                      item.weekday,
                      "is_available",
                      event.target.checked
                    )
                  }
                />
                {weekdays[item.weekday]}
              </label>

              <label>
                Opens
                <input
                  type="time"
                  value={item.opens_at}
                  disabled={!item.is_available}
                  onChange={(event) =>
                    updateHour(
                      item.weekday,
                      "opens_at",
                      event.target.value
                    )
                  }
                />
              </label>

              <label>
                Closes
                <input
                  type="time"
                  value={item.closes_at}
                  disabled={!item.is_available}
                  onChange={(event) =>
                    updateHour(
                      item.weekday,
                      "closes_at",
                      event.target.value
                    )
                  }
                />
              </label>

              <span className="fix-pro-status">
                {item.is_available ? "Open" : "Closed"}
              </span>
            </div>
          ))}
        </div>

        <button
          type="button"
          className="fix-pro-save"
          onClick={() => void saveAvailability()}
          disabled={hoursBusy}
        >
          <Save size={16} />
          {hoursBusy ? "Saving schedule..." : "Save weekly availability"}
        </button>
      </section>

      {showForm && (
        <section className="fix-pro-panel">
          <div className="fix-pro-panel-heading">
            <div>
              <span className="section-kicker">
                {editingId ? "EDIT SERVICE" : "NEW SERVICE LISTING"}
              </span>
              <h2>{editingId ? "Update your service" : "Create a service"}</h2>
              <p>
                Your listing must pass admin review before customers can
                discover it.
              </p>
            </div>
            <div className="fix-pro-panel-icon">
              <BriefcaseBusiness size={21} />
            </div>
          </div>

          <form className="fix-pro-form" onSubmit={publish}>
            <label>
              Service title
              <input
                value={form.title}
                onChange={(event) =>
                  setForm({ ...form, title: event.target.value })
                }
                required
                minLength={3}
                maxLength={120}
                placeholder="e.g. Residential electrical repairs"
              />
            </label>

            <label>
              Service description
              <textarea
                value={form.description}
                onChange={(event) =>
                  setForm({ ...form, description: event.target.value })
                }
                rows={4}
                required
                maxLength={5000}
                placeholder="Describe the work you provide, experience and what customers should expect..."
              />
            </label>

            <label>
              Service category
              <select
                value={form.category}
                onChange={(event) =>
                  setForm({ ...form, category: event.target.value })
                }
              >
                {categoryNames.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <NigeriaLocationFields
              value={location}
              onChange={setLocation}
            />

            <label>
              Pricing method
              <select
                value={form.price_type}
                onChange={(event) =>
                  setForm({
                    ...form,
                    price_type: event.target.value as ServiceForm["price_type"],
                  })
                }
              >
                <option value="quote">Request a quote</option>
                <option value="fixed">Fixed price</option>
                <option value="hourly">Hourly price</option>
              </select>
            </label>

            {form.price_type !== "quote" && (
              <label>
                {form.price_type === "hourly"
                  ? "Price per hour (₦)"
                  : "Fixed service price (₦)"}
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  value={form.price}
                  onChange={(event) =>
                    setForm({ ...form, price: event.target.value })
                  }
                  required
                />
              </label>
            )}

            <div className="fix-pro-grid">
              <label>
                Minimum work duration (hours)
                <input
                  type="number"
                  min="0.5"
                  max="24"
                  step="0.5"
                  value={form.minimum_duration_hours}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      minimum_duration_hours: event.target.value,
                    })
                  }
                  required
                />
              </label>

              <label>
                Maximum work duration (hours)
                <input
                  type="number"
                  min="0.5"
                  max="24"
                  step="0.5"
                  value={form.maximum_duration_hours}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      maximum_duration_hours: event.target.value,
                    })
                  }
                  required
                />
              </label>
            </div>

            <div className="fix-pro-duration-note">
              Customers will choose a work duration within this range when
              requesting your service. For hourly services, AFRINET calculates
              the booking amount using the agreed hours.
            </div>

            <div className="fix-pro-upload">
              <strong>Service cover photo</strong>
              <p>Main image customers see in the NaijaFix marketplace.</p>

              <input
                ref={coverRef}
                type="file"
                accept="image/*"
                hidden
                onChange={selectCover}
              />

              <button
                type="button"
                className="fix-pro-upload-button"
                onClick={() => coverRef.current?.click()}
                disabled={uploading}
              >
                <ImagePlus size={16} />
                Choose cover photo
              </button>

              {coverUrl && (
                <img
                  className="fix-pro-cover-preview"
                  src={coverUrl}
                  alt="Service cover preview"
                />
              )}
            </div>

            <div className="fix-pro-upload">
              <strong>Work samples (up to 8 photos)</strong>
              <p>Show examples of your previous work to customers.</p>

              <input
                ref={portfolioRef}
                type="file"
                accept="image/*"
                multiple
                hidden
                onChange={selectPortfolio}
              />

              <button
                type="button"
                className="fix-pro-upload-button"
                onClick={() => portfolioRef.current?.click()}
                disabled={uploading || portfolioUrls.length >= 8}
              >
                <ImagePlus size={16} />
                Add work samples
              </button>

              <div className="fix-pro-gallery">
                {portfolioUrls.map((url) => (
                  <div className="fix-pro-gallery-item" key={url}>
                    <img src={url} alt="Professional work sample" />
                    <button
                      type="button"
                      aria-label="Remove work sample"
                      onClick={() =>
                        setPortfolioUrls((current) =>
                          current.filter((item) => item !== url)
                        )
                      }
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {uploading && (
              <p className="auth-description">Uploading your photos...</p>
            )}

            <button
              className="fix-pro-submit"
              type="submit"
              disabled={busy || uploading}
            >
              {busy
                ? "Saving service..."
                : editingId
                  ? "Save service changes"
                  : "Submit service for admin review"}
            </button>

            <button
              type="button"
              className="fix-pro-upload-button"
              onClick={resetForm}
            >
              Cancel
            </button>
          </form>
        </section>
      )}

      <section className="fix-pro-panel">
        <div className="fix-pro-panel-heading">
          <div>
            <span className="section-kicker">YOUR LISTINGS</span>
            <h2>My services</h2>
            <p>
              Edit, preview and control the services shown to customers.
            </p>
          </div>
          <div className="fix-pro-panel-icon">
            <Star size={21} />
          </div>
        </div>

        {loading ? (
          <div className="marketplace-message">
            Loading your listings...
          </div>
        ) : services.length === 0 ? (
          <div className="fix-pro-empty">
            <BriefcaseBusiness size={28} />
            <p>You have no service listings yet.</p>
          </div>
        ) : (
          <div className="fix-pro-service-list">
            {services.map((service) => {
              const approved =
                service.verification_status === "approved";

              const price =
                service.price_type === "quote"
                  ? "Quote required"
                  : service.price_type === "hourly"
                    ? `${Number(service.price ?? 0).toLocaleString("en-NG")} / hour`
                    : `₦${Number(service.price ?? 0).toLocaleString("en-NG")}`;

              return (
                <article
                  className="fix-pro-service-item"
                  key={service.id}
                >
                  <div>
                    <span
                      className={`fix-pro-status ${
                        approved && service.is_active ? "active" : ""
                      }`}
                    >
                      {!approved
                        ? service.verification_status || "Pending review"
                        : service.is_active
                          ? "Published"
                          : "Hidden"}
                    </span>

                    <h3>{service.title}</h3>
                    <p>
                      {service.category} · {service.location}
                    </p>

                    <div className="fix-pro-service-meta">
                      <span>{price}</span>
                      <span>
                        {service.minimum_duration_hours ?? 1}–{service.maximum_duration_hours ?? 24} hours
                      </span>
                      <span>
                        {service.rating_average
                          ? `${service.rating_average.toFixed(1)} ★`
                          : "New listing"}
                      </span>
                    </div>
                  </div>

                  <div className="fix-pro-actions">
                    <Link to={`/naijafix/service/${service.id}`}>
                      <Eye size={14} />
                      View
                    </Link>

                    <button
                      type="button"
                      onClick={() => startEditing(service)}
                    >
                      <Pencil size={14} />
                      Edit
                    </button>

                    <button
                      type="button"
                      className={service.is_active ? "danger" : ""}
                      onClick={() => void toggleService(service)}
                    >
                      {service.is_active
                        ? <EyeOff size={14} />
                        : <Eye size={14} />}
                      {service.is_active ? "Hide" : "Activate"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
