"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { formFields } from "../../lib/form-data";
import { Classification, FormData } from "../../lib/types";

const formSchema = z.object({
  nome: z
    .string()
    .min(1, "Nome é obrigatório")
    .min(2, "Nome deve ter pelo menos 2 caracteres")
    .max(100, "Nome deve ter no máximo 100 caracteres"),
  setor: z
    .string()
    .min(1, "Setor é obrigatório")
    .min(2, "Setor deve ter pelo menos 2 caracteres")
    .max(50, "Setor deve ter no máximo 50 caracteres"),
  data: z
    .string()
    .min(1, "Data é obrigatória")
    .refine((date) => {
      const selectedDate = new Date(date);
      const today = new Date();
      return selectedDate <= today;
    }, "Data não pode ser futura"),
  responses: z
    .record(z.string(), z.enum(["essential", "useful", "unnecessary"]))
    .refine((responses) => {
      return Object.keys(responses).length > 0;
    }, "Você deve classificar pelo menos uma funcionalidade"),
  observations: z.record(
    z.string(),
    z.string().max(500, "Observação deve ter no máximo 500 caracteres")
  ),
});

type FormValues = z.infer<typeof formSchema>;

export default function FormularioAnalise() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      responses: {},
      observations: {},
    },
  });

  const watchedResponses = watch("responses");

  const onSubmit = async (data: FormValues) => {
    setIsSubmitting(true);
    setSubmitError("");
    setValidationErrors([]);

    try {
      const response = await fetch("/api/responses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (result.success) {
        setSubmitSuccess(true);
        setTimeout(() => setSubmitSuccess(false), 5000);
      } else {
        if (result.error === "Validation failed") {
          setValidationErrors(result.details || ["Dados inválidos"]);
        } else {
          setSubmitError(result.error || "Erro ao salvar formulário");
        }
      }
    } catch (error) {
      console.error("Submit error:", error);
      setSubmitError(
        "Erro de conexão. Verifique sua internet e tente novamente."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClassificationChange = (
    fieldId: string,
    classification: Classification
  ) => {
    setValue(`responses.${fieldId}`, classification);
  };

  const getCategoryFields = (category: string) => {
    return formFields.filter((field) => field.category === category);
  };

  const categories = Array.from(
    new Set(formFields.map((field) => field.category))
  );

  const getProgressPercentage = () => {
    const totalFields = formFields.length;
    const answeredFields = Object.keys(watchedResponses).length;
    return Math.round((answeredFields / totalFields) * 100);
  };

  const getAnsweredFieldsInCategory = (category: string) => {
    const categoryFields = getCategoryFields(category);
    return categoryFields.filter((field) => watchedResponses[field.id]).length;
  };

  if (submitSuccess) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
          <div className="text-green-600 text-6xl mb-4">✅</div>
          <h2 className="text-2xl font-bold text-green-800 mb-2">
            Formulário Enviado com Sucesso!
          </h2>
          <p className="text-green-700">
            Suas respostas foram salvas. Obrigado pela participação!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Barra de Progresso */}
      <div className="mb-6 bg-white shadow-lg rounded-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold text-gray-900">
            Progresso do Formulário
          </h3>
          <span className="text-sm font-medium text-gray-600">
            {getProgressPercentage()}% concluído
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${getProgressPercentage()}%` }}
          ></div>
        </div>
        <p className="text-sm text-gray-600 mt-2">
          {Object.keys(watchedResponses).length} de {formFields.length}{" "}
          funcionalidades classificadas
        </p>
      </div>

      <div className="bg-white shadow-lg rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">
            👤 Informações do Entrevistado
          </h2>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nome *
              </label>
              <input
                {...register("nome")}
                type="text"
                className="w-full text-black px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Seu nome completo"
              />
              {errors.nome && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.nome.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Setor *
              </label>
              <input
                {...register("setor")}
                type="text"
                className="w-full text-black px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Ex: Desenvolvimento, Marketing"
              />
              {errors.setor && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.setor.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Data *
              </label>
              <input
                {...register("data")}
                type="date"
                className="w-full px-3 text-black py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {errors.data && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.data.message}
                </p>
              )}
            </div>
          </div>

          <div className="mb-6 p-4 bg-blue-50 rounded-lg">
            <h3 className="text-lg font-semibold text-blue-900 mb-2">
              🧭 Instruções
            </h3>
            <ol className="text-blue-800 space-y-1">
              <li>
                1. Leia a descrição de cada categoria e suas funcionalidades.
              </li>
              <li>2. Classifique cada funcionalidade como:</li>
              <li className="ml-4">
                • <strong>✅ Essencial:</strong> sem isso o sistema não funciona
              </li>
              <li className="ml-4">
                • <strong>💡 Útil:</strong> agrega valor, mas não é crítica
              </li>
              <li className="ml-4">
                • <strong>❌ Desnecessária:</strong> o setor não usaria
              </li>
            </ol>
          </div>

          {categories.map((category) => {
            const categoryFields = getCategoryFields(category);
            const answeredInCategory = getAnsweredFieldsInCategory(category);
            const categoryProgress = Math.round(
              (answeredInCategory / categoryFields.length) * 100
            );

            return (
              <div key={category} className="mb-8">
                <div className="flex items-center justify-between mb-6 border-b-2 border-gray-200 pb-2">
                  <h3 className="text-xl font-bold text-gray-900">
                    📋 {category}
                  </h3>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600">
                      {answeredInCategory}/{categoryFields.length}
                    </span>
                    <div className="w-16 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${categoryProgress}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  {getCategoryFields(category).map((field) => (
                    <div key={field.id} className="bg-gray-50 rounded-lg p-6">
                      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between mb-4">
                        <div className="flex-1">
                          <h4 className="text-lg font-semibold text-gray-900 mb-2">
                            {field.name}
                          </h4>
                          <p className="text-gray-700 mb-4">
                            {field.description}
                          </p>

                          {field.questions.length > 0 && (
                            <div className="bg-white rounded-md p-4 mb-4">
                              <h5 className="font-medium text-gray-900 mb-2">
                                Perguntas para reflexão:
                              </h5>
                              <ul className="space-y-1">
                                {field.questions.map((question, index) => (
                                  <li
                                    key={index}
                                    className="text-sm text-gray-600"
                                  >
                                    • {question}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          <div className="mt-4">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Observações (opcional)
                            </label>
                            <textarea
                              {...register(`observations.${field.id}`)}
                              className="w-full px-3 text-black py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                              rows={3}
                              placeholder="Adicione observações específicas sobre esta funcionalidade..."
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-4">
                        <label className="flex items-center">
                          <input
                            type="radio"
                            name={`responses.${field.id}`}
                            value="essential"
                            checked={watchedResponses[field.id] === "essential"}
                            onChange={() =>
                              handleClassificationChange(field.id, "essential")
                            }
                            className="mr-2 text-green-600 focus:ring-green-500"
                          />
                          <span className="text-sm font-medium text-gray-700">
                            ✅ Essencial
                          </span>
                        </label>

                        <label className="flex items-center">
                          <input
                            type="radio"
                            name={`responses.${field.id}`}
                            value="useful"
                            checked={watchedResponses[field.id] === "useful"}
                            onChange={() =>
                              handleClassificationChange(field.id, "useful")
                            }
                            className="mr-2 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm font-medium text-gray-700">
                            💡 Útil
                          </span>
                        </label>

                        <label className="flex items-center">
                          <input
                            type="radio"
                            name={`responses.${field.id}`}
                            value="unnecessary"
                            checked={
                              watchedResponses[field.id] === "unnecessary"
                            }
                            onChange={() =>
                              handleClassificationChange(
                                field.id,
                                "unnecessary"
                              )
                            }
                            className="mr-2 text-red-600 focus:ring-red-500"
                          />
                          <span className="text-sm font-medium text-gray-700">
                            ❌ Desnecessária
                          </span>
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          <div className="mt-8 p-6 bg-gray-50 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              🗒️ Observações Gerais
            </h3>
            <textarea
              className="w-full px-3 py-2 text-black border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={4}
              placeholder="Anote aqui insights, dores e oportunidades levantadas durante a conversa..."
            />
          </div>

          {validationErrors.length > 0 && (
            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
              <h4 className="text-yellow-800 font-medium mb-2">
                ⚠️ Erros de Validação:
              </h4>
              <ul className="text-yellow-700 space-y-1">
                {validationErrors.map((error, index) => (
                  <li key={index}>• {error}</li>
                ))}
              </ul>
            </div>
          )}

          {submitError && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
              <h4 className="text-red-800 font-medium mb-2">
                ❌ Erro ao Enviar:
              </h4>
              <p className="text-red-700">{submitError}</p>
            </div>
          )}

          <div className="mt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="text-sm text-gray-600">
              {Object.keys(watchedResponses).length === 0 && (
                <p className="text-amber-600">
                  ⚠️ Você precisa classificar pelo menos uma funcionalidade
                </p>
              )}
              {Object.keys(watchedResponses).length > 0 &&
                Object.keys(watchedResponses).length < formFields.length && (
                  <p className="text-blue-600">
                    💡 Você pode continuar preenchendo ou enviar o que já tem
                  </p>
                )}
              {Object.keys(watchedResponses).length === formFields.length && (
                <p className="text-green-600">
                  ✅ Todas as funcionalidades foram classificadas!
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={
                isSubmitting || Object.keys(watchedResponses).length === 0
              }
              className="px-8 py-3 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {isSubmitting ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Enviando...
                </>
              ) : (
                <>
                  <span>Enviar Formulário</span>
                  <span className="text-xs opacity-75">
                    ({Object.keys(watchedResponses).length}/{formFields.length})
                  </span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
