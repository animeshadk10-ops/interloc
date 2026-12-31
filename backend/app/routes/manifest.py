from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from pydantic import BaseModel

from app.db.session import get_db
from app.db.models import ClientManifest

router = APIRouter(prefix="/client", tags=["Client & Android OTA Manifest"])


class ManifestResponse(BaseModel):
    publish_id: str
    version: str
    bundle_url: str
    sha256_checksum: str
    is_active: bool


@router.get("/manifest", response_model=ManifestResponse)
async def get_active_client_manifest(
    db: AsyncSession = Depends(get_db)
):
    """Returns the latest active client manifest for Android Publish ID OTA synchronization."""
    query = select(ClientManifest).where(ClientManifest.is_active == True).order_by(desc(ClientManifest.published_at)).limit(1)
    result = await db.execute(query)
    manifest = result.scalar_one_or_none()

    if not manifest:
        # Default fallback bootstrap manifest
        return ManifestResponse(
            publish_id="pub_20260926_01",
            version="1.0.0",
            bundle_url="https://interloc.eclipseindia.xyz/static/bundles/app_v1.zip",
            sha256_checksum="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
            is_active=True
        )

    return ManifestResponse(
        publish_id=manifest.publish_id,
        version=manifest.version,
        bundle_url=manifest.bundle_url,
        sha256_checksum=manifest.sha256_checksum,
        is_active=manifest.is_active
    )
