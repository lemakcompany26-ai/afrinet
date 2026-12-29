
import { useEffect, useMemo, useState } from "react";
import { MapPin, LocateFixed, LoaderCircle } from "lucide-react";
import {
  getNigeriaStates,
  getLGAs,
  getLgaSubAreas,
} from "geo-ng";

export interface NigeriaLocationValue {
  location_state: string;
  location_lga: string;
  location_area: string;
  street_address: string;
  gps_latitude: number | null;
  gps_longitude: number | null;
}

interface Props {
  value: NigeriaLocationValue;
  onChange: (value: NigeriaLocationValue) => void;
  required?: boolean;
  showGps?: boolean;
}

const emptyLocation: NigeriaLocationValue = {
  location_state: "",
  location_lga: "",
  location_area: "",
  street_address: "",
  gps_latitude: null,
  gps_longitude: null,
};

export default function NigeriaLocationFields({
  value,
  onChange,
  required = true,
  showGps = true,
}: Props) {
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsMessage, setGpsMessage] = useState("");

  const states = useMemo(() => getNigeriaStates(), []);

  const selectedState = states.find(
    (state) => state.code === value.location_state
  );

  const lgas = useMemo(() => {
    if (!value.location_state) return [];

    return getLGAs(
      value.location_state as Parameters<typeof getLGAs>[0]
    );
  }, [value.location_state]);

  const areas = useMemo(() => {
    if (!value.location_state || !value.location_lga) return [];

    return getLgaSubAreas(
      value.location_state as Parameters<typeof getLgaSubAreas>[0],
      value.location_lga
    ) || [];
  }, [value.location_state, value.location_lga]);

  useEffect(() => {
    if (
      value.location_lga &&
      lgas.length &&
      !lgas.includes(value.location_lga)
    ) {
      onChange({
        ...value,
        location_lga: "",
        location_area: "",
      });
    }
  }, [value.location_state]);

  function update(
    field: keyof NigeriaLocationValue,
    next: string | number | null
  ) {
    onChange({
      ...value,
      [field]: next,
    });
  }

  function selectState(code: string) {
    onChange({
      ...value,
      location_state: code,
      location_lga: "",
      location_area: "",
    });
  }

  function selectLga(lga: string) {
    onChange({
      ...value,
      location_lga: lga,
      location_area: "",
    });
  }

  function captureGps() {
    setGpsMessage("");

    if (!navigator.geolocation) {
      setGpsMessage("GPS is not supported on this device.");
      return;
    }

    setGpsLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        onChange({
          ...value,
          gps_latitude: position.coords.latitude,
          gps_longitude: position.coords.longitude,
        });

        setGpsMessage("Location coordinates captured.");
        setGpsLoading(false);
      },
      (error) => {
        setGpsLoading(false);

        setGpsMessage(
          error.code === error.PERMISSION_DENIED
            ? "Allow location permission in your browser settings."
            : "Could not capture your location. Try again."
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000,
      }
    );
  }

  return (
    <section className="ng-location-fields">
      <div className="ng-location-heading">
        <MapPin size={18} />
        <div>
          <strong>Location details</strong>
          <span>Choose your Nigerian address</span>
        </div>
      </div>

      <label>
        State
        <select
          value={value.location_state}
          onChange={(event) => selectState(event.target.value)}
          required={required}
        >
          <option value="">Select state</option>
          {states.map((state) => (
            <option key={state.code} value={state.code}>
              {state.name}
            </option>
          ))}
        </select>
      </label>

      <label>
        Local Government Area
        <select
          value={value.location_lga}
          onChange={(event) => selectLga(event.target.value)}
          disabled={!value.location_state}
          required={required}
        >
          <option value="">
            {value.location_state ? "Select LGA" : "Select a state first"}
          </option>
          {lgas.map((lga) => (
            <option key={lga} value={lga}>
              {lga}
            </option>
          ))}
        </select>
      </label>

      <label>
        Area / neighbourhood
        <input
          list="ng-location-area-options"
          value={value.location_area}
          onChange={(event) => update("location_area", event.target.value)}
          placeholder="Choose or enter your area"
          maxLength={120}
          required={required}
          disabled={!value.location_lga}
        />

        <datalist id="ng-location-area-options">
          {areas.map((area) => (
            <option key={area} value={area} />
          ))}
        </datalist>

        <small>
          Select a suggested area or type your own neighbourhood.
        </small>
      </label>

      <label>
        Full street address
        <textarea
          value={value.street_address}
          onChange={(event) => update("street_address", event.target.value)}
          placeholder="House number, street, estate or landmark"
          rows={3}
          maxLength={300}
          required={required}
        />
      </label>

      {showGps && (
        <div className="ng-gps-panel">
          <button
            type="button"
            className="ng-gps-button"
            onClick={captureGps}
            disabled={gpsLoading}
          >
            {gpsLoading ? (
              <LoaderCircle size={16} className="ng-location-spinner" />
            ) : (
              <LocateFixed size={16} />
            )}
            {gpsLoading ? "Capturing location..." : "Use my current GPS location"}
          </button>

          {value.gps_latitude !== null &&
            value.gps_longitude !== null && (
              <span className="ng-gps-success">
                GPS coordinates saved
              </span>
            )}

          {gpsMessage && (
            <small role="status">{gpsMessage}</small>
          )}
        </div>
      )}
    </section>
  );
}

export const emptyNigeriaLocation = emptyLocation;
