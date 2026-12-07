import unittest
from datetime import date

from generate_contribution_chart import recent_days


class RecentDays(unittest.TestCase):
    def test_keeps_last_53_weeks_up_to_today(self):
        days = {"2025-01-01": 9, "2025-12-02": 1, "2026-12-07": 3, "2026-12-08": 5}
        out = recent_days(days, date(2026, 12, 7))
        self.assertEqual(out["asOf"], "2026-12-07")
        self.assertEqual(out["days"], {"2025-12-02": 1, "2026-12-07": 3})


if __name__ == "__main__":
    unittest.main()
