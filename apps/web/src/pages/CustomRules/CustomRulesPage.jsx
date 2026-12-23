import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { listCustomRules, updateCustomRule, deleteCustomRule } from "../../api/endpoints/customRules.js";
import { Table } from "../../components/ui/Table.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Modal } from "../../components/ui/Modal.jsx";
import { CustomRuleForm } from "./CustomRuleForm.jsx";

export function CustomRulesPage() {
  const [isModalOpen, setModalOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: rules = [], isLoading, isError } = useQuery({
    queryKey: ["customRules"],
    queryFn: listCustomRules
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, enabled }) => updateCustomRule(id, { enabled }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["customRules"] })
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCustomRule,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["customRules"] })
  });

  const columns = [
    { key: "name", label: "Name" },
    { key: "pattern", label: "Pattern", render: (row) => <code>{row.pattern}</code> },
    { key: "sensitivity", label: "Sensitivity" },
    {
      key: "enabled",
      label: "Enabled",
      render: (row) => (
        <Button
          variant="ghost"
          onClick={() => toggleMutation.mutate({ id: row.id, enabled: !row.enabled })}
          disabled={toggleMutation.isPending}
        >
          {row.enabled ? "Yes — disable" : "No — enable"}
        </Button>
      )
    },
    {
      key: "actions",
      label: "",
      render: (row) => (
        <Button
          variant="danger"
          onClick={() => deleteMutation.mutate(row.id)}
          disabled={deleteMutation.isPending}
        >
          Delete
        </Button>
      )
    }
  ];

  return (
    <div>
      <div className="page-header">
        <h1>Custom detection rules</h1>
        <Button onClick={() => setModalOpen(true)}>+ New rule</Button>
      </div>
      <p>
        Flag anything matching a pattern specific to your organization — an internal
        employee ID format, a project codename, anything the built-in detectors
        don&apos;t know about. Every enabled rule here runs on every inspection, the
        same as the built-in detectors.
      </p>

      {isError ? (
        <p>Could not load custom rules. Try refreshing.</p>
      ) : isLoading ? (
        <p>Loading...</p>
      ) : (
        <Table
          columns={columns}
          rows={rules}
          rowKey="id"
          emptyMessage="No custom rules yet — create one to detect something specific to your organization."
        />
      )}

      <Modal isOpen={isModalOpen} onClose={() => setModalOpen(false)} title="Create custom detection rule">
        <CustomRuleForm onSuccess={() => setModalOpen(false)} />
      </Modal>
    </div>
  );
}
