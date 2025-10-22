"use client";

import { useState } from "react";
import FormularioAnalise from "./components/FormularioAnalise";
import { RespostasView } from "./components/RespostasView";

export default function Home() {
  const [view, setView] = useState<"form" | "responses">("form");

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">
                🧩 Análise de Funcionalidades - Task Manager
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setView("form")}
                className={`px-3 py-2 rounded-md text-sm font-medium ${
                  view === "form"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Formulário
              </button>
              <button
                onClick={() => setView("responses")}
                className={`px-3 py-2 rounded-md text-sm font-medium ${
                  view === "responses"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Respostas
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {view === "form" ? <FormularioAnalise /> : <RespostasView />}
      </main>
    </div>
  );
}
