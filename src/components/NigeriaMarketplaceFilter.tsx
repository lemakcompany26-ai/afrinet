
import { useEffect, useState } from "react";
import { getNigeriaStates, getLGAs } from "geo-ng";
import { MapPin, X } from "lucide-react";

interface Props {
  onChange: (state: string, lga: string) => void;
}

export default function NigeriaMarketplaceFilter({
  onChange,
}: Props) {
  const [states, setStates] = useState<
    { code: string; name: string }[]
  >([]);
  const [lgas, setLgas] = useState<string[]>([]);
  const [state, setState] = useState("");
  const [lga, setLga] = useState("");

  useEffect(() => {
    setStates(
      getNigeriaStates() as { code: string; name: string }[]
    );
  }, []);

  useEffect(() => {
    const selected = states.find(
      (item) => item.name === state
    );

    setLgas(
      selected
        ? (getLGAs(
            selected.code as Parameters<typeof getLGAs>[0]
          ) as string[])
        : []
    );

    setLga("");
    onChange(state, "");
  }, [state, states]);

  function changeLga(value: string) {
    setLga(value);
    onChange(state, value);
  }

  function clear() {
    setState("");
    setLga("");
    setLgas([]);
    onChange("", "");
  }

  return (
    <div className="ng-marketplace-filter">
      <div className="ng-marketplace-filter-title">
        <MapPin size={17} />
        <strong>Filter by location</strong>
      </div>

      <select
        aria-label="Filter by state"
        value={state}
        onChange={(event) => setState(event.target.value)}
      >
        <option value="">All states</option>
        {states.map((item) => (
          <option key={item.code} value={item.name}>
            {item.name}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by LGA"
        value={lga}
        disabled={!state}
        onChange={(event) => changeLga(event.target.value)}
      >
        <option value="">All LGAs in selected state</option>
        {lgas.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      {(state || lga) && (
        <button type="button" onClick={clear}>
          <X size={14} />
          Clear location
        </button>
      )}
    </div>
  );
}
