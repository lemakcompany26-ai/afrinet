
import { useEffect, useState } from "react";
import {
  getNigeriaStates,
  getLGAs,
  getLgaSubAreas,
} from "geo-ng";
import { MapPin, LocateFixed } from "lucide-react";

export interface NigeriaLocationValue {
  location_state: string;
  location_lga: string;
  location_area: string;
  street_address: string;
  gps_latitude: number | null;
  gps_longitude: number | null;
  location_sharing_enabled: boolean;
}

export const emptyNigeriaLocation: NigeriaLocationValue = {
  location_state: "",
  location_lga: "",
  location_area: "",
  street_address: "",
  gps_latitude: null,
  gps_longitude: null,
  location_sharing_enabled: false,
};

interface Props {
  value: NigeriaLocationValue;
  onChange: (value: NigeriaLocationValue) => void;
  required?: boolean;
}

export default function NigeriaLocationFields({
  value,
  onChange,
  required = true,
}: Props) {
  const [states, setStates] = useState<
    { code: string; name: string }[]
  >([]);
  const [lgas, setLgas] = useState<string[]>([]);
  const [areas, setAreas] = useState<string[]>([]);
  const [gpsBusy, setGpsBusy] = useState(false);
  const [gpsMessage, setGpsMessage] = useState("");

  useEffect(() => {
    setStates(
      getNigeriaStates() as { code: string; name: string }[]
    );
  }, []);

  useEffect(() => {
    const selected = states.find(
      (item) => item.name === value.location_state
    );

    if (!selected) {
      setLgas([]);
      return;
    }

    setLgas(
      getLGAs(
        selected.code as Parameters<typeof getLGAs>[0]
      ) as string[]
    );
  }, [states, value.location_state]);

  useEffect(() => {
    const selected = states.find(
      (item) => item.name === value.location_state
    );

    if (!selected || !value.location_lga) {
      setAreas([]);
      return;
    }

    try {
      setAreas(
        getLgaSubAreas(
          selected.code as Parameters<typeof getLgaSubAreas>[0],
          value.location_lga
        ) as string[]
      );
    } catch {
      setAreas([]);
    }
  }, [states, value.location_state, value.location_lga]);

  function update(changes: Partial<NigeriaLocationValue>) {
    onChange({ ...value, ...changes });
  }

  function enableGps() {
    setGpsMessage("");

    if (!navigator.geolocation) {
      setGpsMessage("GPS is not supported by this browser.");
      return;
    }

    setGpsBusy(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        update({
          gps_latitude: position.coords.latitude,
          gps_longitude: position.coords.longitude,
          location_sharing_enabled: true,
        });

        setGpsMessage("GPS location saved successfully.");
        setGpsBusy(false);
      },
      (error) => {
        setGpsBusy(false);
        setGpsMessage(
          error.code === error.PERMISSION_DENIED
            ? "Please allow location permission in your device settings."
            : "Unable to get your GPS location. Please try again."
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
        <MapPin size={19} />
        <div>
          <strong>Business location</strong>
          <p>
            Help nearby customers discover your services or store.
          </p>
        </div>
      </div>

      <label>
        State
        <select
          required={required}
          value={value.location_state}
          onChange={(event) =>
            update({
              location_state: event.target.value,
              location_lga: "",
              location_area: "",
            })
          }
        >
          <option value="">Select state</option>
          {states.map((item) => (
            <option key={item.code} value={item.name}>
              {item.name}
            </option>
          ))}
        </select>
      </label>

      <label>
        Local Government Area
        <select
          required={required}
          disabled={!value.location_state}
          value={value.location_lga}
          onChange={(event) =>
            update({
              location_lga: event.target.value,
              location_area: "",
            })
          }
        >
          <option value="">Select LGA</option>
          {lgas.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>

      <label>
        Area / neighbourhood
        <input
          value={value.location_area}
          onChange={(event) =>
            update({ location_area: event.target.value })
          }
          placeholder="e.g. Bodija, Challenge, Ring Road"
          list="ng-location-areas"
        />
        <datalist id="ng-location-areas">
          {areas.map((area) => (
            <option key={area} value={area} />
          ))}
        </datalist>
        <small>
          You can enter an area manually if it is not listed.
        </small>
      </label>

      <label>
        Street address
        <input
          required={required}
          value={value.street_address}
          onChange={(event) =>
            update({ street_address: event.target.value })
          }
          placeholder="Street, building or business address"
        />
      </label>

      <div className="ng-gps-panel">
        <div>
          <strong>Live GPS discovery</strong>
          <p>
            Allow AFRINET to use your device location so nearby
            customers can find you by distance.
          </p>
        </div>

        <button
          type="button"
          onClick={enableGps}
          disabled={gpsBusy}
        >
          <LocateFixed size={17} />
          {gpsBusy ? "Finding location..." : "Enable GPS"}
        </button>

        {value.location_sharing_enabled &&
          value.gps_latitude !== null &&
          value.gps_longitude !== null && (
            <p className="ng-gps-success">
              GPS coordinates saved.
            </p>
          )}

        {gpsMessage && <p role="status">{gpsMessage}</p>}

        <label className="ng-gps-toggle">
          <input
            type="checkbox"
            checked={value.location_sharing_enabled}
            onChange={(event) =>
              update({
                location_sharing_enabled: event.target.checked,
                ...(!event.target.checked
                  ? {
                      gps_latitude: null,
                      gps_longitude: null,
                    }
                  : {}),
              })
            }
          />
          Allow customers to find me using GPS
        </label>
      </div>
    </section>
  );
}
