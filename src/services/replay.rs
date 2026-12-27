use std::collections::HashMap;
use std::sync::{Mutex, OnceLock};

use serde::Deserialize;
use serde_json::{json, Value};
use tracing::warn;

use crate::api::ApiState;
use crate::domain::snapshot::AllocationSnapshot;
use crate::replay::session::{self, ReplayDiff, ReplayOverrides, ReplayResult};

use super::ServiceError;

/// 差异查询只需要排位和差异，避免长期保存整份日志和去重集合。
type ReplayCache = Mutex<HashMap<String, (AllocationSnapshot, ReplayDiff)>>;

fn last_replays() -> &'static ReplayCache {
    static LAST: OnceLock<ReplayCache> = OnceLock::new();
    LAST.get_or_init(|| Mutex::new(HashMap::new()))
}

pub fn replay_result_json(result: &ReplayResult) -> Value {
    json!({
        "round_id": result.round_id,
        "revision": result.revision,
        "version": result.version,
        "messages": result.messages,
        "board": result.board,
        "outcomes": result.outcomes,
        "diff": result.diff,
        "settlement": result.settlement,
        "event_count": result.events.len(),
    })
}

/// 记录一次重放结果（按 `round_id` 归档，供 `/api/replay/diff` 与 activate replay 复用）。
fn remember_replay(result: &ReplayResult) {
    if let Ok(mut map) = last_replays().lock() {
        map.insert(
            result.round_id.clone(),
            (result.board.clone(), result.diff.clone()),
        );
    }
}

pub async fn do_replay(
    state: &ApiState,
    overrides: ReplayOverrides,
) -> anyhow::Result<ReplayResult> {
    let cfg = state.cfg.get().await;
    let result = session::replay(state.messages.as_ref(), &cfg, overrides).await?;
    remember_replay(&result);
    Ok(result)
}

/// 仅用于明确要求写回的操作。普通回放、试算和导出保持只读。
pub async fn apply(state: &ApiState, result: ReplayResult) -> Value {
    let response = replay_result_json(&result);
    remember_replay(&result);
    state.pipeline.restore(result).await;
    super::display::clear_cache();
    response
}

/// 消息变更后的重算。
pub async fn recompute(state: &ApiState) -> anyhow::Result<Value> {
    let cfg = state.cfg.get().await;
    let result = session::replay(state.messages.as_ref(), &cfg, ReplayOverrides::default()).await?;
    Ok(apply(state, result).await)
}

#[derive(Deserialize, Default)]
pub struct ReplayBody {
    #[serde(default)]
    pub overrides: ReplayOverrides,
}

pub async fn run_replay(state: &ApiState, body: ReplayBody) -> Result<Value, ServiceError> {
    let result = do_replay(state, body.overrides).await.map_err(ServiceError::from)?;
    Ok(replay_result_json(&result))
}

pub async fn replay_diff(state: &ApiState) -> Result<Value, ServiceError> {
    let cfg = state.cfg.get().await;
    let round_id = cfg.round.round_id.clone();
    let stored = last_replays()
        .lock()
        .ok()
        .and_then(|map| map.get(&round_id).cloned());
    let (board, diff) = match stored {
        Some(cached) => cached,
        None => {
            let result = do_replay(state, ReplayOverrides::default()).await?;
            (result.board, result.diff)
        }
    };

    let (live_version, live_board) = state.pipeline.board().await;
    let live_snapshot: Option<AllocationSnapshot> = match serde_json::from_value(live_board) {
        Ok(board) => Some(board),
        Err(e) => {
            warn!("实时 board 反序列化失败: {e}");
            None
        }
    };
    let live_diff: Option<ReplayDiff> =
        live_snapshot.map(|live| ReplayDiff::from_boards(&live, &board));

    Ok(json!({
        "version": board.version,
        "base_version": diff.base_version,
        "diff": diff,
        "live_version": live_version,
        "live_diff": live_diff,
    }))
}

/// 原始事件日志（C-3）：返回**最后 `limit` 条**（`limit=0` 为全部）。
pub async fn list_raw_events(state: &ApiState, limit: usize) -> Result<Value, ServiceError> {
    let cfg = state.cfg.get().await;
    let events = state
        .messages
        .read_raw_events(&cfg.round.round_id, limit)
        .await
        .map_err(ServiceError::from)?;
    Ok(json!({
        "round_id": cfg.round.round_id,
        "count": events.len(),
        "limit": limit,
        "events": events,
    }))
}
