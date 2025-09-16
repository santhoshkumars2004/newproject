import VariantDetailBase from "./VariantDetailBase";

export default function Q6Detail() {
  return (
    <VariantDetailBase
      config={{
        title: "Q6",
        endpoint: "/api/specs/q6",
        columnKey: "Q6",
        currentKey: "q6",
        currentRoute: "/q6-detail"
      }}
    />
  );
}
