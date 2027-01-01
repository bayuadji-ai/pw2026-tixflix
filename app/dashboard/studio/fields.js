import { useId } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const kolom = [
  ["nama", "Nama studio", {}],
  ["jumlahBaris", "Jumlah baris (1–10)", { type: "number", min: 1, max: 10 }],
  [
    "kursiPerBaris",
    "Kursi per baris (1–12)",
    { type: "number", min: 1, max: 12 },
  ],
];

export default function Fields({ studio }) {
  const id = useId();
  return kolom.map(([name, label, props]) => (
    <div key={name} className="flex flex-col gap-2">
      <Label htmlFor={id + name}>{label}</Label>
      <Input
        id={id + name}
        name={name}
        defaultValue={studio?.[name]}
        required
        {...props}
      />
    </div>
  ));
}
