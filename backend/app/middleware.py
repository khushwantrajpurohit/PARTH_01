from fastapi.middleware.cors import CORSMiddleware
from app.config import settings


def setup_cors(app):
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        # Next may choose a different local port when 3000 is occupied.
        # Keep local development working while retaining the explicit
        # production origins configured above.
        allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
