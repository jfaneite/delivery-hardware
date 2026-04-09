export class DeliveryCalculator {
  // Configuration / Constants
  private IVA = 1.19; // 19% IVA
  private JUAN_PROFIT_TARGET = 1.10; // 10% profit target TO JUAN
  private FERRETER_PROFIT_TARGET = 1.15; // 15% profit target TO FERRETERIA

  // Real-world ironmongery costs (Adjust these to actuals)
  private DRIVER_WAGE_HR = 4600; // CLP per Hour with tax included
  private GAS_PRICE = 1250; // CLP/L - THIS WILL BE OVERRIDDEN BY THE API LATER
  private BASE_LOAD_TIME = 15; // minutes

  private GAS_AVERAGE_CONSUMPTION: number;
  private VEHICLE_MAINTENANCE_PER_KM: number;
  private VEHICLE_OWNERSHIP_PER_KM: number;

  constructor() {
    this.GAS_AVERAGE_CONSUMPTION = this.calculateGasConsumptionKmPerLiter(8.5); // km/L
    this.VEHICLE_MAINTENANCE_PER_KM = this.calculateMaintenanceCostPerKm(500000, 10000); // CLP/KM
    this.VEHICLE_OWNERSHIP_PER_KM = this.calculateVehicleOwnershipCostPerKm(387000, 2000, 18000000, 50000, 0.20); // CLP/KM
  }

  // Allow updating the gas price from the API
  public setGasPrice(price: number) {
    this.GAS_PRICE = price;
  }

  private calculateGasConsumptionKmPerLiter(litersPer100km: number): number {
    return 100 / litersPer100km;
  }

  private calculateMaintenanceCostPerKm(maintenanceCostClp: number, maintenanceIntervalKm: number): number {
    return maintenanceCostClp / maintenanceIntervalKm;
  }

  private calculateVehicleOwnershipCostPerKm(
    monthlyCreditPayment: number,
    estimatedMonthlyKm: number,
    vehicleValue: number,
    expectedAnnualKm: number,
    annualDepreciationRate: number
  ): number {
    const creditCostPerKm = monthlyCreditPayment / estimatedMonthlyKm;
    const annualDepreciationClp = vehicleValue * annualDepreciationRate;
    const depreciationPerKm = annualDepreciationClp / expectedAnnualKm;
    return creditCostPerKm + depreciationPerKm;
  }

  private calculateVehicleRunningCost(distanceKm: number): number {
    const costPerKm =
      (this.GAS_PRICE / this.GAS_AVERAGE_CONSUMPTION) + // Gas cost
      this.VEHICLE_MAINTENANCE_PER_KM + // Maintenance cost
      this.VEHICLE_OWNERSHIP_PER_KM; // Credit + Depreciation cost
    return costPerKm * distanceKm;
  }

  private calculateTime(mapMins: number, weight: number, floor: number = 0): number {
    const unloadTimeHr = ((this.BASE_LOAD_TIME + (weight / 20)) / 60) * 2;
    const driveTimeHr = mapMins / 60;
    const baseTime = driveTimeHr + unloadTimeHr;
    const floorFactor = 1 + (floor * 0.10); // 10% extra per floor
    return baseTime * floorFactor;
  }

  private calculateLaborCost(mapMins: number, weight: number, staffCount: number, floor: number = 0): number {
    const totalTime = this.calculateTime(mapMins, weight, floor);
    return totalTime * (this.DRIVER_WAGE_HR * staffCount);
  }

  private calculateTripCost(distance: number, mapMins: number, weight: number, staffCount: number, floor: number = 0): number {
    const vehicleCost = this.calculateVehicleRunningCost(distance);
    const laborCost = this.calculateLaborCost(mapMins, weight, staffCount, floor);
    return vehicleCost + laborCost;
  }

  private applyBusinessLogic(tripCost: number, loyaltyDiscount: number, trafficFactor: number): number {
    return tripCost * (1 - loyaltyDiscount) * (1 + trafficFactor);
  }

  public getFinalPrice(
    distanceKm: number,
    mapMins: number,
    trafficFactor: number,
    weightKg: number,
    isFrequent: boolean = false,
    floor: number = 0
  ) {
    const staffCount = weightKg > 50 ? 2 : 1;
    const loyaltyDiscount = isFrequent ? 0.10 : 0.0;

    const totalTime = this.calculateTime(mapMins, weightKg, floor);
    const tripCost = this.calculateTripCost(distanceKm, mapMins, weightKg, staffCount, floor);
    const netServicePrice = this.applyBusinessLogic(tripCost, loyaltyDiscount, trafficFactor);
    const netServicePricePlusProfit = netServicePrice * this.JUAN_PROFIT_TARGET * this.FERRETER_PROFIT_TARGET;

    const grossPrice = netServicePricePlusProfit * this.IVA;

    return {
      netCostToBusiness: Math.round(tripCost),
      priceForCustomerNet: Math.round(netServicePricePlusProfit),
      totalCustomerPriceIncIva: Math.round(grossPrice),
      timeEstimateHrs: Math.round(totalTime * 100) / 100, // round to 2 decimal places
      staffRequired: staffCount,
      juansProfitMargin: Math.round(((netServicePrice * this.JUAN_PROFIT_TARGET) / 100) * 100) / 100,
      ferreteriasProfitMargin: Math.round(((netServicePrice * this.FERRETER_PROFIT_TARGET) / 100) * 100) / 100,
    };
  }
}
