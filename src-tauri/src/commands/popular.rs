use std::time::Duration;

use log::{debug, info};
use time::format_description::well_known::Rfc3339;

use crate::{PocketSyncState, app_error::AppError};

const UPLOAD_TIMEOUT: Duration = Duration::from_secs(30);

#[tauri::command(async)]
pub async fn upload_recent_file(state: tauri::State<'_, PocketSyncState>) -> Result<(), AppError> {
    debug!("Command: popular.upload_recent_file");

    // Copy the path out so the read lock is not held across file and network I/O.
    let recent_file_path = {
        let pocket_path = state.0.pocket_path.read().await;
        pocket_path.join("System/recent.bin")
    };

    let metadata = match tokio::fs::metadata(&recent_file_path).await {
        Ok(metadata) => metadata,
        Err(err) if err.kind() == std::io::ErrorKind::NotFound => {
            info!("Recent File: no System/recent.bin, skipping upload");
            return Ok(());
        }
        Err(err) => return Err(err.into()),
    };
    // The Pocket rewrites recent.bin as games are played, so its modification time is the last play.
    let last_modified = time::OffsetDateTime::from(metadata.modified()?);

    let timestamp = last_modified.format(&Rfc3339)?;
    let bytes = tokio::fs::read(&recent_file_path).await?;

    let url =
        format!("https://openfpga-cores.mattpannella.workers.dev/usage?played_at={timestamp}");

    let client = reqwest::Client::builder().timeout(UPLOAD_TIMEOUT).build()?;
    let res = client
        .post(&url)
        .header("Content-Type", "application/octet-stream")
        .body(bytes)
        .send()
        .await?;

    info!("Recent File: {}", res.status());
    res.error_for_status()?;

    Ok(())
}

/*
https://openfpga-cores.mattpannella.workers.dev/usage/cores
https://openfpga-cores.mattpannella.workers.dev/usage/plays (this is the raw rows from the bins with the user ID removed)
*/
