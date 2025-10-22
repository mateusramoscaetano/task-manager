"use client";

import { useState, useEffect } from "react";
import { FormResponse } from "../../lib/types";

export function RespostasView() {
  const [responses, setResponses] = useState<FormResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchResponses();
  }, []);

  const fetchResponses = async () => {
    try {
      const response = await fetch("/api/responses");
      const result = await response.json();

      if (result.success) {
        setResponses(result.data);
      } else {
        setError("Erro ao carregar respostas");
      }
    } catch (err) {
      setError("Erro de conexão");
    } finally {
      setLoading(false);
    }
  };

  const getClassificationIcon = (classification: string) => {
    switch (classification) {
      case "essential":
        return "✅";
      case "useful":
        return "💡";
      case "unnecessary":
        return "❌";
      default:
        return "⚪";
    }
  };

  const getClassificationLabel = (classification: string) => {
    switch (classification) {
      case "essential":
        return "Essencial";
      case "useful":
        return "Útil";
      case "unnecessary":
        return "Desnecessária";
      default:
        return "Não respondido";
    }
  };

  const getClassificationColor = (classification: string) => {
    switch (classification) {
      case "essential":
        return "text-green-600 bg-green-50";
      case "useful":
        return "text-blue-600 bg-blue-50";
      case "unnecessary":
        return "text-red-600 bg-red-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg text-gray-600">Carregando respostas...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <div className="text-red-600 text-4xl mb-2">⚠️</div>
        <p className="text-red-700">{error}</p>
        <button
          onClick={fetchResponses}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
        >
          Tentar Novamente
        </button>
      </div>
    );
  }

  if (responses.length === 0) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
        <div className="text-gray-400 text-4xl mb-2">📝</div>
        <p className="text-gray-600">Nenhuma resposta encontrada.</p>
        <p className="text-gray-500 text-sm mt-2">
          As respostas do formulário aparecerão aqui.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white shadow-lg rounded-lg p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          📊 Respostas Recebidas ({responses.length})
        </h2>
        <p className="text-gray-600">
          Visualize todas as respostas do formulário de análise de
          funcionalidades.
        </p>
      </div>

      {responses.map((response) => (
        <div
          key={response.id}
          className="bg-white shadow-lg rounded-lg overflow-hidden"
        >
          <div className="px-6 py-4 bg-gray-50 border-b">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {response.nome}
                </h3>
                <p className="text-sm text-gray-600">
                  {response.setor} • {response.data}
                </p>
              </div>
              <div className="mt-2 sm:mt-0 text-sm text-gray-500">
                {new Date(response.created_at!).toLocaleString("pt-BR")}
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="space-y-6">
              {Object.entries(response.responses).map(
                ([fieldId, classification]) => {
                  const fieldName = fieldId
                    .replace(/-/g, " ")
                    .replace(/\b\w/g, (l) => l.toUpperCase());
                  const observation = response.observations[fieldId];

                  return (
                    <div key={fieldId} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-gray-700">
                          {fieldName}
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${getClassificationColor(
                            classification
                          )}`}
                        >
                          {getClassificationIcon(classification)}{" "}
                          {getClassificationLabel(classification)}
                        </span>
                      </div>

                      {observation && observation.trim() && (
                        <div className="mt-3 p-3 bg-white rounded-md border-l-4 border-blue-500">
                          <h6 className="text-xs font-medium text-gray-600 mb-1">
                            Observações:
                          </h6>
                          <p className="text-sm text-gray-700 whitespace-pre-wrap">
                            {observation}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                }
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
