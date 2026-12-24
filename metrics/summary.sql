-- Час закрытия интервала. Выпуск и план показаны с начала смены.
SELECT shift, hour,
       SUM(plan_t) OVER shift_to_hour AS plan,
       SUM(output_t) OVER shift_to_hour AS actual,
       SUM(stopped_min) OVER shift_to_hour AS minutes,
       stopped_min AS duration, cause
FROM log
WINDOW shift_to_hour AS (
    PARTITION BY shift ORDER BY hour
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
)
ORDER BY shift, hour;
