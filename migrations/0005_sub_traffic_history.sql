-- 流量历史快照：算近期日均消耗，给账号挑选权重用。
ALTER TABLE sub_links ADD COLUMN traffic_prev_download INTEGER;
ALTER TABLE sub_links ADD COLUMN traffic_prev_checked_at INTEGER;
