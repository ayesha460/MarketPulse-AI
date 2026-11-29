from datetime import datetime, time, date
from typing import Tuple, Set
import zoneinfo

# Indian Standard Timezone
IST = zoneinfo.ZoneInfo("Asia/Kolkata")

# Regular Market Hours for NSE / BSE Equities (Normal Trading Session)
MARKET_OPEN_TIME = time(9, 15)   # 09:15 AM IST
MARKET_CLOSE_TIME = time(15, 30) # 03:30 PM IST

# Official NSE / BSE Trading Holidays (2024 - 2026 recognized calendar)
# Dates formatted as (year, month, day)
NSE_BSE_HOLIDAYS: Set[date] = {
    # 2024 Holidays
    date(2024, 1, 22), # Special holiday (Ayodhya Ram Mandir Pran Pratishtha)
    date(2024, 1, 26), # Republic Day
    date(2024, 3, 8),  # Mahashivratri
    date(2024, 3, 25), # Holi
    date(2024, 3, 29), # Good Friday
    date(2024, 4, 11), # Id-Ul-Fitr
    date(2024, 4, 17), # Ram Navami
    date(2024, 5, 1),  # Maharashtra Day
    date(2024, 5, 20), # General Parliamentary Elections (Mumbai)
    date(2024, 6, 17), # Bakri Id
    date(2024, 7, 17), # Muharram
    date(2024, 8, 15), # Independence Day
    date(2024, 10, 2), # Mahatma Gandhi Jayanti
    date(2024, 11, 1), # Diwali Laxmi Pujan (Regular session closed, Muhurat trading evening only)
    date(2024, 11, 15),# Gurunanak Jayanti
    date(2024, 11, 20),# Maharashtra Assembly Elections
    date(2024, 12, 25),# Christmas

    # 2025 Holidays
    date(2025, 2, 26), # Mahashivratri
    date(2025, 3, 14), # Holi
    date(2025, 3, 31), # Id-Ul-Fitr
    date(2025, 4, 10), # Mahavir Jayanti
    date(2025, 4, 14), # Dr. Baba Saheb Ambedkar Jayanti
    date(2025, 4, 18), # Good Friday
    date(2025, 5, 1),  # Maharashtra Day
    date(2025, 8, 15), # Independence Day
    date(2025, 8, 27), # Ganesh Chaturthi
    date(2025, 10, 2), # Mahatma Gandhi Jayanti
    date(2025, 10, 21),# Diwali Laxmi Pujan
    date(2025, 10, 22),# Diwali Balipratipada
    date(2025, 11, 5), # Gurunanak Jayanti
    date(2025, 12, 25),# Christmas

    # 2026 Holidays
    date(2026, 1, 26), # Republic Day
    date(2026, 2, 16), # Mahashivratri
    date(2026, 3, 4),  # Holi
    date(2026, 3, 20), # Id-Ul-Fitr
    date(2026, 4, 3),  # Good Friday
    date(2026, 4, 14), # Dr. Ambedkar Jayanti
    date(2026, 5, 1),  # Maharashtra Day
    date(2026, 5, 27), # Bakri Id
    date(2026, 6, 26), # Muharram
    date(2026, 8, 15), # Independence Day
    date(2026, 9, 14), # Milad-un-Nabi
    date(2026, 10, 2), # Mahatma Gandhi Jayanti
    date(2026, 10, 20),# Dussehra
    date(2026, 11, 9), # Diwali Laxmi Pujan
    date(2026, 11, 10),# Diwali Balipratipada
    date(2026, 11, 24),# Gurunanak Jayanti
    date(2026, 12, 25),# Christmas
}

class IndianMarketCalendar:
    @classmethod
    def get_market_status(cls, dt: datetime = None) -> Tuple[str, str]:
        """
        Calculates exact Indian Stock Market (NSE/BSE) trading status.
        Returns:
            (status, reason):
            status: "OPEN" or "CLOSED"
            reason: descriptive reason (e.g., "Regular Trading Session", "Weekend (Sunday)", "Exchange Holiday: ...")
        """
        if dt is None:
            now_ist = datetime.now(IST)
        else:
            if dt.tzinfo is None:
                now_ist = dt.replace(tzinfo=IST)
            else:
                now_ist = dt.astimezone(IST)

        current_date = now_ist.date()
        current_time = now_ist.time()
        weekday = now_ist.weekday() # 0 = Monday, 5 = Saturday, 6 = Sunday

        # 1. Weekend Check
        if weekday == 5:
            return "CLOSED", "Weekend (Saturday - Exchange Closed)"
        if weekday == 6:
            return "CLOSED", "Weekend (Sunday - Exchange Closed)"

        # 2. Holiday Check
        if current_date in NSE_BSE_HOLIDAYS:
            return "CLOSED", f"Exchange Holiday ({current_date.strftime('%B %d, %Y')})"

        # 3. Market Trading Hours Check (09:15 to 15:30 IST)
        if current_time < MARKET_OPEN_TIME:
            return "CLOSED", "Pre-Market / Before Market Hours (Opens at 09:15 IST)"
        elif current_time > MARKET_CLOSE_TIME:
            return "CLOSED", "Post-Market / After Market Hours (Closed at 15:30 IST)"

        return "OPEN", "Regular Trading Session (09:15 - 15:30 IST)"

    @classmethod
    def is_market_open(cls, dt: datetime = None) -> bool:
        status, _ = cls.get_market_status(dt)
        return status == "OPEN"
