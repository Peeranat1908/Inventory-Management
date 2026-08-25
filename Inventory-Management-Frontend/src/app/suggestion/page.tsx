"use client";
import {
  CubeIcon,
  ClipboardDocumentListIcon,
  ShoppingCartIcon,
  ChartBarIcon,
} from "@heroicons/react/24/solid";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function SuggestionPage() {
  const router = useRouter();

  useEffect(() => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      router.replace("/");
    }
  }, [router]);

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Left Side */}
      <div className="md:w-1/2 w-full flex flex-col justify-center items-center bg-[#1389D8] py-12 px-4">
        {/* Logo */}
        <CubeIcon className="h-24 w-24 text-white mb-6" />
        <h1 className="text-5xl font-bold mb-4 text-white">WareLink</h1>
        <div className="bg-white w-full max-w-md p-6 rounded-lg shadow">
          <p className="text-base text-gray-800 leading-relaxed">
            Streamline your business with our comprehensive inventory management
            solution featuring real-time tracking, automated alerts, and
            detailed analytics.
            <br />
            <br />
            Perfect for retailers and warehouses of any size, our platform
            reduces costs, prevents stockouts, and integrates seamlessly with
            your existing systems.
          </p>
        </div>
      </div>

      {/* Right Side */}
      <div className="md:w-1/2 w-full flex flex-col justify-center items-center bg-white py-12 px-4">
        <h1 className="text-5xl font-bold mb-8 text-gray-800">Overview</h1>

        <div className="flex items-center bg-white w-full max-w-md p-6 rounded-lg shadow mb-6">
          <CubeIcon className="h-12 w-12 text-[#4B5563] mr-4" />
          <div>
            <h2 className="text-lg font-semibold text-gray-800">Dashboard</h2>
            <p className="text-gray-600">Overview & alerts</p>
          </div>
        </div>

        <div className="flex items-center bg-white w-full max-w-md p-6 rounded-lg shadow mb-6">
          <ClipboardDocumentListIcon className="h-12 w-12 text-[#4B5563] mr-4" />
          <div>
            <h2 className="text-lg font-semibold text-gray-800 mb-2">
              Inventory
            </h2>
            <p className="text-gray-600">
              All Products, Stock Levels, Locations, Adjustments
            </p>
          </div>
        </div>

        <div className="flex items-center bg-white w-full max-w-md p-6 rounded-lg shadow mb-6">
          <ShoppingCartIcon className="h-12 w-12 text-[#4B5563] mr-4" />
          <div>
            <h2 className="text-lg font-semibold text-gray-800 mb-2">Order</h2>
            <p className="text-gray-600">Purchase, sales, transfers</p>
          </div>
        </div>

        <div className="flex items-center bg-white w-full max-w-md p-6 rounded-lg shadow">
          <ChartBarIcon className="h-12 w-12 text-[#4B5563] mr-4" />
          <div>
            <h2 className="text-lg font-semibold text-gray-800 mb-2">Report</h2>
            <p className="text-gray-600">Analytics & forecasting</p>
          </div>
        </div>
        <div className="w-full max-w-md flex justify-end mt-6">
          <button
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center"
            onClick={() => router.push("/dashboard")}
          >
            Start
          </button>
        </div>
      </div>
    </div>
  );
}
