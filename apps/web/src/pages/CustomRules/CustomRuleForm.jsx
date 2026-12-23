import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createCustomRule } from "../../api/endpoints/customRules.js";
import { Input } from "../../components/ui/Input.jsx";
import { Button } from "../../components/ui/Button.jsx";

const SENSITIVITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

export function CustomRuleForm({ onSuccess }) {
  const [name, setName] = useState("");
  const [pattern, setPattern] = useState("");
  const [sensitivity, setSensitivity] = useState("HIGH");
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: createCustomRule,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customRules"] });
      onSuccess?.();
    }
  });

  function handleSubmit(e) {
    e.preventDefault();
    mutation.mutate({ name, pattern, sensitivity });
  }

  return (
    <form onSubmit={handleSubmit}>
      <Input label="Rule name" value={name} onChange={(e) => setName(e.target.value)} required />
      <Input
        label="Pattern (regular expression)"
        value={pattern}
        onChange={(e) => setPattern(e.target.value)}
        placeholder="EMP-\d{6}"
        required
      />
      <label>Sensitivity</label>
      <select value={sensitivity} onChange={(e) => setSensitivity(e.target.value)}>
        {SENSITIVITIES.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
      <Button type="submit" disabled={mutation.isPending}>
        {mutation.isPending ? "Saving..." : "Create rule"}
      </Button>
      {mutation.isError && (
        <p className="form-error">
          {mutation.error?.response?.data?.error?.message ?? "Could not create that rule."}
        </p>
      )}
    </form>
  );
}
