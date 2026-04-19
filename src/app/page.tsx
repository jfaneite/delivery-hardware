'use client';

import { useState, useEffect } from 'react';
import { DeliveryCalculator } from '@/lib/calculator';
import { MapPin, Truck, CheckCircle2, Navigation, Map } from 'lucide-react';

export default function DeliveryApp() {
  const [gasPrice, setGasPrice] = useState<number>(1250);
  const [distance, setDistance] = useState<number>(0);
  const [timeMins, setTimeMins] = useState<number>(0);
  const [weightKg, setWeightKg] = useState<number>(0);
  const [floor, setFloor] = useState<number>(0);
  const [isFrequent, setIsFrequent] = useState<boolean>(false);
  const [trafficFactor, setTrafficFactor] = useState<number>(0);
  const [results, setResults] = useState<any>(null);

  // Fetch true gas price from our API on load
  useEffect(() => {
    fetch('/api/gas')
      .then(res => res.json())
      .then(data => {
        if (data && data.price) {
          setGasPrice(data.price);
        }
      })
      .catch(err => console.error("Could not fetch gas price", err));
  }, []);

  const calculate = (e: React.FormEvent) => {
    e.preventDefault();
    const calc = new DeliveryCalculator();
    calc.setGasPrice(gasPrice);
    const finalResult = calc.getFinalPrice(
      distance,
      timeMins,
      trafficFactor,
      weightKg,
      isFrequent,
      floor
    );
    setResults(finalResult);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-500 selection:text-white">
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 py-6 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-600/20">
              <Truck className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-blue-500">
              GoDelivery
            </h1>
          </div>
          <div className="px-3 py-1 bg-green-50 text-green-700 border border-green-200 rounded-full text-sm font-medium flex items-center">
            <CheckCircle2 className="w-4 h-4 mr-2" />
            Precio Combustible: ${gasPrice.toLocaleString()} CLP
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Form Column */}
        <div className="lg:col-span-7">
          <form onSubmit={calculate} className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-2xl font-bold mb-6">Detalles del Envío</h2>

            <div className="space-y-6">

              {/* Maps Placeholder */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 mb-6">
                <p className="text-sm text-slate-500 mb-3 font-medium uppercase tracking-wider">Integración con Google Maps</p>
                <p className="text-sm text-slate-600 mb-4">En un entorno de producción, esto sería reemplazado por el autocompletado de direcciones de Google Maps, el cual calcula automáticamente la distancia y el tiempo.</p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Distancia (km)</label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      value={distance || ''}
                      onChange={e => setDistance(parseFloat(e.target.value))}
                      className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                      placeholder="ej. 15.5"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Tiempo (min)</label>
                    <input
                      type="number"
                      required
                      value={timeMins || ''}
                      onChange={e => setTimeMins(parseFloat(e.target.value))}
                      className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                      placeholder="ej. 25"
                    />
                  </div>
                </div>
              </div>

              {/* Delivery Specs */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2 text-slate-700">Peso Total (kg)</label>
                  <input
                    type="number"
                    required
                    value={weightKg || ''}
                    onChange={e => setWeightKg(parseFloat(e.target.value))}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    placeholder="ej. 250"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-slate-700">Piso de Entrega (0 = PB)</label>
                  <input
                    type="number"
                    required
                    value={floor}
                    onChange={e => setFloor(parseInt(e.target.value))}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    min="0"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2 text-slate-700">Estado del Tráfico</label>
                  <select
                    value={trafficFactor}
                    onChange={e => setTrafficFactor(parseFloat(e.target.value))}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all appearance-none"
                  >
                    <option value="0">Despejado / Normal</option>
                    <option value="0.1">Moderado (+10%)</option>
                    <option value="0.2">Tráfico Pesado (+20%)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-slate-700">Tipo de Cliente</label>
                  <div className="flex items-center h-12">
                    <label className="flex items-center cursor-pointer relative">
                      <input
                        type="checkbox"
                        className="peer sr-only"
                        checked={isFrequent}
                        onChange={e => setIsFrequent(e.target.checked)}
                      />
                      <div className="w-11 h-6 bg-slate-200 rounded-full peer peer-checked:bg-blue-600 transition-colors"></div>
                      <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-5 shadow-sm"></div>
                      <span className="ml-3 text-sm font-medium">Cliente Frecuente (-10%)</span>
                    </label>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 rounded-xl shadow-lg shadow-blue-600/20 transition-all hover:-translate-y-0.5 active:translate-y-0"
              >
                Calcular Precio
              </button>
            </div>
          </form>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-5 relative">
          <div className="sticky top-6">
            {!results ? (
              <div className="h-full min-h-[400px] border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-slate-400 p-8 text-center bg-slate-50/50">
                <Map className="w-12 h-12 mb-4 text-slate-300" />
                <p className="font-medium text-slate-600 mb-1">Aún no se ha calculado</p>
                <p className="text-sm">Complete los detalles a la izquierda para ver el desglose y el precio.</p>
              </div>
            ) : (
              <div className="bg-slate-900 rounded-2xl p-8 text-white shadow-xl shadow-slate-900/10">
                <h3 className="text-lg font-medium text-slate-300 mb-1">Precio Total para el Cliente</h3>
                <div className="text-5xl font-bold mb-8 tracking-tight">
                  ${results.totalCustomerPriceIncIva.toLocaleString()} <span className="text-xl text-slate-400 font-normal">CLP</span>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center py-3 border-b border-slate-800">
                    <span className="text-slate-400">Costo Neto Empresa</span>
                    <span className="font-medium">${results.netCostToBusiness.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center py-3 border-b border-slate-800">
                    <span className="text-slate-400">Precio Neto (Sin IVA)</span>
                    <span className="font-medium">${results.priceForCustomerNet.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center py-3 border-b border-slate-800">
                    <span className="text-slate-400">Tiempo Est.</span>
                    <span className="font-medium">{results.timeEstimateHrs} Horas</span>
                  </div>
                  <div className="flex justify-between items-center py-3 border-b border-slate-800">
                    <span className="text-slate-400">Personal Requerido</span>
                    <span className="font-medium inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/20 text-blue-300">
                      {results.staffRequired} {results.staffRequired > 1 ? 'Personas' : 'Persona'}
                    </span>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-800 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-slate-500 mb-1 uppercase tracking-wider font-semibold">Ganancia Juan</p>
                    <p className="text-green-400 font-bold">${results.juansProfitMargin.toLocaleString()} CLP</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-1 uppercase tracking-wider font-semibold">Ganancia Ferretería</p>
                    <p className="text-blue-400 font-bold">${results.ferreteriasProfitMargin.toLocaleString()} CLP</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
