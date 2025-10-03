import React, { useState, useEffect } from 'react';

export default function CorporationTaxCalculator() {
  const [formData, setFormData] = useState({
    customerId: '',
    baseTariff: '',
    advanceAmount: '',
    paymentDate: '',
    lastDate: ''
  });

  const [calculatedValues, setCalculatedValues] = useState({
    houseTax: 0,
    drainageTax: 0,
    maintenanceTax: 0,
    totalTax: 0
  });

  const [discount, setDiscount] = useState({
    percentage: 0,
    amount: 0,
    totalBillAfterDiscount: 0
  });

  const [payment, setPayment] = useState({
    fine: 0,
    finePercentage: 0,
    amountToBePaid: 0,
    daysDifference: 0
  });

  const [errors, setErrors] = useState({});
  const [showDiscount, setShowDiscount] = useState(false);
  const [showPayment, setShowPayment] = useState(false);

  // Calculate taxes automatically when base tariff changes
  useEffect(() => {
    const base = parseFloat(formData.baseTariff) || 0;
    
    if (base > 0) {
      const houseTax = base * 0.10;
      const drainageTax = (base + houseTax) * 0.06;
      const maintenanceTax = base * 0.05;
      const totalTax = base + houseTax + drainageTax + maintenanceTax;

      setCalculatedValues({
        houseTax,
        drainageTax,
        maintenanceTax,
        totalTax
      });

      // Reset discount and payment when values change
      setShowDiscount(false);
      setShowPayment(false);
    } else {
      setCalculatedValues({
        houseTax: 0,
        drainageTax: 0,
        maintenanceTax: 0,
        totalTax: 0
      });
    }
  }, [formData.baseTariff]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateDates = () => {
    const { paymentDate, lastDate } = formData;
    
    if (!paymentDate || !lastDate) {
      setErrors(prev => ({
        ...prev,
        dates: 'Both payment date and last date are required'
      }));
      return false;
    }

    const payment = new Date(paymentDate);
    const last = new Date(lastDate);

    if (payment < last) {
      setErrors(prev => ({
        ...prev,
        dates: 'Payment date must be greater than or equal to last date of payment'
      }));
      return false;
    }

    setErrors(prev => ({
      ...prev,
      dates: ''
    }));
    return true;
  };

  const calculateDiscount = () => {
    if (calculatedValues.totalTax === 0) {
      setErrors(prev => ({
        ...prev,
        discount: 'Please enter base tariff first'
      }));
      return;
    }

    const { totalTax } = calculatedValues;
    let discountPercentage = 0;

    if (totalTax >= 100 && totalTax <= 4000) {
      discountPercentage = 5;
    } else if (totalTax >= 4001 && totalTax <= 5000) {
      discountPercentage = 10;
    } else if (totalTax >= 5001 && totalTax <= 6000) {
      discountPercentage = 12;
    } else if (totalTax >= 6001 && totalTax <= 7000) {
      discountPercentage = 14;
    }

    const discountAmount = (totalTax * discountPercentage) / 100;
    const totalBillAfterDiscount = totalTax - discountAmount;

    setDiscount({
      percentage: discountPercentage,
      amount: discountAmount,
      totalBillAfterDiscount
    });

    setShowDiscount(true);
    setErrors(prev => ({
      ...prev,
      discount: ''
    }));
  };

  const calculatePayment = () => {
    if (!validateDates()) {
      return;
    }

    if (calculatedValues.totalTax === 0) {
      setErrors(prev => ({
        ...prev,
        payment: 'Please enter base tariff first'
      }));
      return;
    }

    if (!showDiscount) {
      setErrors(prev => ({
        ...prev,
        payment: 'Please calculate discount first'
      }));
      return;
    }

    const payment = new Date(formData.paymentDate);
    const last = new Date(formData.lastDate);
    const daysDiff = Math.floor((payment - last) / (1000 * 60 * 60 * 24));

    let finePercentage = 0;

    if (daysDiff < 30) {
      finePercentage = 10;
    } else if (daysDiff >= 31 && daysDiff <= 60) {
      finePercentage = 15;
    } else if (daysDiff > 60) {
      finePercentage = 25;
    }

    const fineAmount = (discount.totalBillAfterDiscount * finePercentage) / 100;
    const advanceAmount = parseFloat(formData.advanceAmount) || 0;
    const amountToBePaid = discount.totalBillAfterDiscount + fineAmount - advanceAmount;

    setPayment({
      fine: fineAmount,
      finePercentage,
      amountToBePaid,
      daysDifference: daysDiff
    });

    setShowPayment(true);
    setErrors(prev => ({
      ...prev,
      payment: ''
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-xl p-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-800">🧮 Corporation Tax Bill Calculator</h1>
          </div>

          {/* Input Form */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Customer ID
              </label>
              <input
                type="text"
                name="customerId"
                value={formData.customerId}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Enter customer ID"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Base Tariff (₹)
              </label>
              <input
                type="number"
                name="baseTariff"
                value={formData.baseTariff}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Enter base tariff"
                step="0.01"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Advance Amount (₹)
              </label>
              <input
                type="number"
                name="advanceAmount"
                value={formData.advanceAmount}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Enter advance amount"
                step="0.01"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Last Date of Payment
              </label>
              <input
                type="date"
                name="lastDate"
                value={formData.lastDate}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date of Payment
              </label>
              <input
                type="date"
                name="paymentDate"
                value={formData.paymentDate}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          </div>

          {errors.dates && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
              <span className="text-red-500 text-xl">⚠️</span>
              <p className="text-red-700 text-sm">{errors.dates}</p>
            </div>
          )}

          {/* Tax Breakdown */}
          {calculatedValues.totalTax > 0 && (
            <div className="bg-indigo-50 rounded-lg p-6 mb-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                📋 Tax Breakdown
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-lg">
                  <p className="text-sm text-gray-600">Base Tariff</p>
                  <p className="text-xl font-bold text-gray-800">₹{parseFloat(formData.baseTariff).toFixed(2)}</p>
                </div>
                <div className="bg-white p-4 rounded-lg">
                  <p className="text-sm text-gray-600">House Tax (10%)</p>
                  <p className="text-xl font-bold text-gray-800">₹{calculatedValues.houseTax.toFixed(2)}</p>
                </div>
                <div className="bg-white p-4 rounded-lg">
                  <p className="text-sm text-gray-600">Drainage Tax (6%)</p>
                  <p className="text-xl font-bold text-gray-800">₹{calculatedValues.drainageTax.toFixed(2)}</p>
                </div>
                <div className="bg-white p-4 rounded-lg">
                  <p className="text-sm text-gray-600">Maintenance Tax (5%)</p>
                  <p className="text-xl font-bold text-gray-800">₹{calculatedValues.maintenanceTax.toFixed(2)}</p>
                </div>
              </div>
              <div className="mt-4 bg-indigo-600 text-white p-4 rounded-lg">
                <p className="text-sm">Total Tax</p>
                <p className="text-2xl font-bold">₹{calculatedValues.totalTax.toFixed(2)}</p>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-4 mb-6">
            <button
              onClick={calculateDiscount}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold shadow-md"
            >
              Check Discount
            </button>
            <button
              onClick={calculatePayment}
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-semibold shadow-md"
            >
              Check Payment
            </button>
          </div>

          {errors.discount && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
              <span className="text-red-500 text-xl">⚠️</span>
              <p className="text-red-700 text-sm">{errors.discount}</p>
            </div>
          )}

          {errors.payment && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
              <span className="text-red-500 text-xl">⚠️</span>
              <p className="text-red-700 text-sm">{errors.payment}</p>
            </div>
          )}

          {/* Discount Display */}
          {showDiscount && (
            <div className="bg-green-50 border-2 border-green-200 rounded-lg p-6 mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Discount Applied</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Discount Percentage:</span>
                  <span className="font-bold text-green-700">{discount.percentage}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Discount Amount:</span>
                  <span className="font-bold text-green-700">₹{discount.amount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center pt-3 border-t-2 border-green-300">
                  <span className="text-gray-800 font-semibold">Total Bill After Discount:</span>
                  <span className="text-xl font-bold text-green-700">₹{discount.totalBillAfterDiscount.toFixed(2)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Payment Display */}
          {showPayment && (
            <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Payment Details</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Days Difference:</span>
                  <span className="font-bold text-blue-700">{payment.daysDifference} days</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Fine ({payment.finePercentage}%):</span>
                  <span className="font-bold text-red-600">₹{payment.fine.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Bill After Discount:</span>
                  <span className="font-bold text-gray-800">₹{discount.totalBillAfterDiscount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Advance Amount:</span>
                  <span className="font-bold text-green-600">-₹{(parseFloat(formData.advanceAmount) || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center pt-3 border-t-2 border-blue-300">
                  <span className="text-gray-800 font-semibold text-lg">Amount to be Paid:</span>
                  <span className="text-2xl font-bold text-blue-700">₹{payment.amountToBePaid.toFixed(2)}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Formula Reference */}
        <div className="mt-6 bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">Calculation Formulas</h3>
          <ul className="space-y-2 text-sm text-gray-700">
            <li><strong>House Tax:</strong> 10% of Base Tariff</li>
            <li><strong>Drainage Tax:</strong> 6% of (Base Tariff + House Tax)</li>
            <li><strong>Maintenance Tax:</strong> 5% of Base Tariff</li>
            <li><strong>Total Tax:</strong> Base Tariff + House Tax + Drainage Tax + Maintenance Tax</li>
            <li><strong>Discount:</strong> Based on Total Tax range (5%-14%)</li>
            <li><strong>Fine:</strong> Based on days difference (10%-25%)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}