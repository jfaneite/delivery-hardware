import math

class DeliveryCalculator:
    def __init__(self):
        # Configuration / Constants
        self.__IVA = 1.19 # 19% IVA
        self.__JUAN_PROFIT_TARGET = 1.10 # 10% profit target TO JUAN
        self.__FERRETER_PROFIT_TARGET = 1.15 # 15% profit target TO FERRETERIA
        
        # Real-world ironmongery costs (Adjust these to your actuals)
        self.__DRIVER_WAGE_HR = 4600   # CLP per Hour with tax included (imposisiones)
        self.__GAS_AVERAGE_CONSUMPTION = self.__calculate_gas_consumption_km_per_liter(8.5) # km/L - JMC Vigus Work 2023 (Diesel)
        self.__GAS_PRICE = 1250 # CLP/L
        self.__VEHICLE_MAINTENANCE_PER_KM = self.__calculate_maintenance_cost_per_km(500000, 10000) # CLP/KM
        self.__VEHICLE_OWNERSHIP_PER_KM = self.__calculate_vehicle_ownership_cost_per_km(387000, 2000, 18000000, 50000, 0.20) # CLP/KM
        self.__BASE_LOAD_TIME = 15 # minutes
    
    def __calculate_gas_consumption_km_per_liter(self, liters_per_100km):
        """
        Calculate fuel efficiency in km/L from L/100km.
        
        Args:
            liters_per_100km: Fuel consumption in liters per 100 kilometers (e.g., 8.5 L/100km)
        
        Returns:
            Fuel efficiency in kilometers per liter (km/L)
        
        Example:
            8.5 L/100km = 100 / 8.5 = 11.76 km/L
        """
        return 100 / liters_per_100km
    
    def __calculate_maintenance_cost_per_km(self, maintenance_cost_clp, maintenance_interval_km):
        """
        Calculate maintenance cost per kilometer.
        
        Args:
            maintenance_cost_clp: Total maintenance cost in CLP (e.g., 500,000 CLP)
            maintenance_interval_km: Maintenance interval in kilometers (e.g., 10,000 km)
        
        Returns:
            Maintenance cost per kilometer in CLP/km
        
        Example:
            $500,000 CLP every 10,000 km = 50 CLP/km
        """
        return maintenance_cost_clp / maintenance_interval_km
    
    def __calculate_vehicle_ownership_cost_per_km(self, monthly_credit_payment, estimated_monthly_km, 
                                                   vehicle_value, expected_annual_km, annual_depreciation_rate):
        """
        Calculate vehicle ownership cost per km (credit payment + depreciation).
        Uses Method 2: Annual depreciation rate approach.
        
        Args:
            monthly_credit_payment: Monthly loan payment in CLP (e.g., 387,000 CLP)
            estimated_monthly_km: Expected kilometers driven per month (e.g., 2,000 km)
            vehicle_value: Total vehicle value in CLP (e.g., 18,000,000 CLP)
            expected_annual_km: Expected kilometers driven per year (e.g., 50,000 km)
            annual_depreciation_rate: Annual depreciation rate for pickup trucks (e.g., 0.20 for 20%)
        
        Returns:
            Total ownership cost per kilometer in CLP/km (credit + depreciation)
        
        Example:
            Monthly credit: 387,000 CLP / 2,000 km/month = 193.5 CLP/km
            Depreciation: (18,000,000 * 0.20) / 50,000 km/year = 72 CLP/km
            Total: 193.5 + 72 = 265.5 CLP/km
        """
        # Credit payment cost per km
        credit_cost_per_km = monthly_credit_payment / estimated_monthly_km
        
        # Annual depreciation cost per km (Method 2)
        annual_depreciation_clp = vehicle_value * annual_depreciation_rate
        depreciation_per_km = annual_depreciation_clp / expected_annual_km
        
        return credit_cost_per_km + depreciation_per_km

    def __calculate_vehicle_running_cost(self, distance_km):
        """Calculate the total running cost of the vehicle per km including ownership costs."""
        cost_per_km = (
            (self.__GAS_PRICE / self.__GAS_AVERAGE_CONSUMPTION) +  # Gas cost
            self.__VEHICLE_MAINTENANCE_PER_KM +                     # Maintenance cost
            self.__VEHICLE_OWNERSHIP_PER_KM                         # Credit + Depreciation cost
        )
        return cost_per_km * distance_km

    def __calculate_time(self, map_mins, weight, floor=0):
        """Step A: Calculate total time including traffic and physical unloading.
        Adds 10% per floor (e.g. floor 5 = 50% more time)."""
        # Unloading rule: 5 mins base + 1 min per 20kg
        # * 2 because uploading and downloading
        unload_time_hr = ((self.__BASE_LOAD_TIME + (weight / 20)) / 60) * 2
        drive_time_hr = (map_mins / 60)
        base_time = drive_time_hr + unload_time_hr
        # 10% extra time per floor (floor 5 = 50% more)
        floor_factor = 1 + (floor * 0.10)
        return base_time * floor_factor

    def __calculate_labor_cost(self, map_mins, weight, staff_count, floor=0):
        """Calculate the labor cost per km."""
        
        total_time = self.__calculate_time(map_mins, weight, floor)
        return total_time * (self.__DRIVER_WAGE_HR * staff_count)
    
    def __calculate_trip_cost(self, distance, map_mins, weight, staff_count, floor=0):
        """Step B: Calculate internal net cost (Vehicle + Labor)."""
        vehicle_cost = self.__calculate_vehicle_running_cost(distance)
        labor_cost = self.__calculate_labor_cost(map_mins, weight, staff_count, floor)
        return vehicle_cost + labor_cost

    def __apply_business_logic(self, trip_cost, loyalty_discount, traffic_factor):
        """Step C: Add 10% profit and apply loyalty factor."""
        return trip_cost * (1 - loyalty_discount) * (1 + traffic_factor)

    def get_final_price(self, distance_km, map_mins, traffic_factor, weight_kg, is_frequent=False, floor=0):
        """The Master Formula: Combines all steps and adds Chilean Tax."""
        
        # Determine if 1 or 2 staff are needed (e.g., items > 50kg)
        staff_count = 2 if weight_kg > 50 else 1
        loyalty_discount = 0.10 if is_frequent else 0.0
        
        # Execute Private Methods
        total_time = self.__calculate_time(map_mins, weight_kg, floor)
        trip_cost = self.__calculate_trip_cost(distance_km, map_mins, weight_kg, staff_count, floor)
        net_service_price = self.__apply_business_logic(trip_cost, loyalty_discount, traffic_factor)
        net_service_price_plus_profit = net_service_price * self.__JUAN_PROFIT_TARGET * self.__FERRETER_PROFIT_TARGET
        
        # Final Step: Add 19% IVA
        gross_price = net_service_price_plus_profit * self.__IVA
        
        return {
            "Net Cost to Business": round(trip_cost),
            "Price for Customer (NET)": round(net_service_price_plus_profit),
            "Total Customer Price (INC IVA)": round(gross_price),
            "Time Estimate (Hrs)": round(total_time, 2),
            "Staff Required": staff_count,
            "Juan's Profit Margin": round((net_service_price * self.__JUAN_PROFIT_TARGET) / 100, 2),
            "Ferreteria's Profit Margin": round((net_service_price * self.__FERRETER_PROFIT_TARGET) / 100, 2),
        }

# --- Terminal Execution ---
if __name__ == "__main__":
    calc = DeliveryCalculator()
    
    print("--- IRONMONGERY DELIVERY CALCULATOR ---")
    dist = float(input("Distance (Round Trip km): "))
    mins = float(input("Estimated Map Time (One way mins): "))
    print("Traffic: 0=Clear, 0.1=Moderate, 0.2=Stuck")
    traf = float(input("Traffic Factor: "))
    kg   = float(input("Total Weight (kg): "))
    floor = int(input("Delivery floor (0 = ground): "))
    freq = input("Frequent Client? (y/n): ").lower() == 'y'
    
    result = calc.get_final_price(dist, mins, traf, kg, freq, floor)
    
    print("\n--- RESULTS (CLP) ---")
    for key, value in result.items():
        print(f"{key}: {value:,}")