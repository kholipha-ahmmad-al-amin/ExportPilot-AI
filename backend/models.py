"""SQLAlchemy models for identity, factory, and trade workflow records."""

import datetime
import uuid

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Index,
    Integer,
    JSON,
    String,
    Text,
)
from sqlalchemy.orm import relationship

from backend.database import Base


def gen_uuid() -> str:
    return str(uuid.uuid4())


def utc_now() -> datetime.datetime:
    return datetime.datetime.now(datetime.timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    full_name_bn = Column(String(255), nullable=False)
    role = Column(String(50), default="factory_owner", nullable=False, index=True)
    factory_name = Column(String(255), nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    is_verified = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    products = relationship("ProductScan", back_populates="user", cascade="all, delete-orphan")
    documents = relationship("ParsedDocument", back_populates="user", cascade="all, delete-orphan")
    factory_profile = relationship(
        "FactoryProfile", back_populates="user", cascade="all, delete-orphan", uselist=False
    )
    trade_deals = relationship("TradeDeal", back_populates="user", cascade="all, delete-orphan")
    buyer_interactions = relationship(
        "BuyerInteraction", back_populates="user", cascade="all, delete-orphan"
    )


class RevokedSession(Base):
    """Persist logout across workers and releases without changing user credentials."""

    __tablename__ = "revoked_sessions"

    jti_hash = Column(String(64), primary_key=True)
    expires_at = Column(DateTime(timezone=True), nullable=False, index=True)


class FactoryProfile(Base):
    __tablename__ = "factory_profiles"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    legal_name = Column(String(255), nullable=False)
    country_code = Column(String(2), default="BD", nullable=False)
    address = Column(Text, nullable=True)
    registration_number = Column(String(100), nullable=True, index=True)
    exporter_registration_number = Column(String(100), nullable=True)
    verification_status = Column(String(32), default="pending", nullable=False, index=True)
    certifications_json = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)

    user = relationship("User", back_populates="factory_profile")


class Product(Base):
    __tablename__ = "products"
    __table_args__ = (Index("ix_products_owner_hs", "user_id", "hs_code"),)

    id = Column(String(36), primary_key=True, default=gen_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    hs_code = Column(String(20), nullable=True)
    hs_description = Column(String(500), nullable=True)
    unit_cost = Column(Float, nullable=True)
    currency = Column(String(3), default="BDT", nullable=False)
    monthly_capacity = Column(Integer, nullable=True)
    attributes_json = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)

    user = relationship("User")
    trade_deals = relationship("TradeDeal", back_populates="product")


class ProductScan(Base):
    """Legacy product scan table kept for existing API and seeded preset data."""

    __tablename__ = "products_and_scans"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    user_id = Column(String(36), ForeignKey("users.id"), nullable=True)
    title_bn = Column(String(255), nullable=False)
    title_en = Column(String(255), nullable=False)
    hs_code_8digit = Column(String(20), index=True, nullable=False)
    hs_chapter_name = Column(String(255), nullable=True)
    unit_cost_bdt = Column(Float, default=0.0)
    buying_house_offer_bdt = Column(Float, default=0.0)
    recommended_fob_usd = Column(Float, default=0.0)
    recommended_fob_bdt = Column(Float, default=0.0)
    monthly_capacity_units = Column(Integer, default=5000)
    middleman_margin_saved_pct = Column(Float, default=32.0)
    extra_profit_per_shipment_usd = Column(Float, default=14400.0)
    cbam_co2_kg = Column(Float, default=0.45)
    eu_benchmark_co2_kg = Column(Float, default=1.80)
    compliance_score = Column(Integer, default=90)
    image_path = Column(String(500), nullable=True)
    studio_image_path = Column(String(500), nullable=True)
    details_json = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now)

    user = relationship("User", back_populates="products")


class GlobalBuyer(Base):
    __tablename__ = "global_buyers"

    id = Column(String(50), primary_key=True)
    company_name = Column(String(255), nullable=False)
    city = Column(String(100), nullable=False)
    country = Column(String(100), nullable=False)
    country_code = Column(String(10), nullable=False)
    hs_code_8digit = Column(String(20), index=True, nullable=False)
    tariff_for_bangladesh_pct = Column(Float, default=0.0)
    tariff_for_competitors_pct = Column(Float, default=9.5)
    trade_scheme = Column(String(255), nullable=False)
    typical_moq_units = Column(Integer, default=3000)
    target_fob_usd = Column(Float, default=5.0)
    annual_import_usd = Column(Float, default=1000000.0)


class TradeDeal(Base):
    __tablename__ = "trade_deals"
    __table_args__ = (Index("ix_trade_deals_owner_created", "user_id", "created_at"),)

    id = Column(String(36), primary_key=True, default=gen_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    product_id = Column(String(36), ForeignKey("products.id", ondelete="SET NULL"), nullable=True)
    preset_id = Column(String(100), nullable=True, index=True)
    # Analysis completion is not the same as a signed or shipped trade deal.
    status = Column(String(32), default="analysis_ready", nullable=False, index=True)
    input_json = Column(JSON, nullable=False)
    result_json = Column(JSON, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    completed_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    user = relationship("User", back_populates="trade_deals")
    product = relationship("Product", back_populates="trade_deals")
    compliance_audits = relationship(
        "ComplianceAudit", back_populates="trade_deal", cascade="all, delete-orphan"
    )
    buyer_interactions = relationship(
        "BuyerInteraction", back_populates="trade_deal", cascade="all, delete-orphan"
    )


class ComplianceAudit(Base):
    __tablename__ = "compliance_audits"
    __table_args__ = (Index("ix_compliance_audits_deal_type", "trade_deal_id", "audit_type"),)

    id = Column(String(36), primary_key=True, default=gen_uuid)
    trade_deal_id = Column(String(36), ForeignKey("trade_deals.id", ondelete="CASCADE"), nullable=False)
    audit_type = Column(String(64), nullable=False)
    verdict = Column(String(32), nullable=False)
    measured_value = Column(Float, nullable=True)
    reference_value = Column(Float, nullable=True)
    findings_json = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    trade_deal = relationship("TradeDeal", back_populates="compliance_audits")


class BuyerInteraction(Base):
    __tablename__ = "buyer_interactions"
    __table_args__ = (Index("ix_buyer_interactions_owner_created", "user_id", "created_at"),)

    id = Column(String(36), primary_key=True, default=gen_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    trade_deal_id = Column(String(36), ForeignKey("trade_deals.id", ondelete="SET NULL"), nullable=True)
    global_buyer_id = Column(String(50), ForeignKey("global_buyers.id", ondelete="SET NULL"), nullable=True)
    interaction_type = Column(String(32), nullable=False)
    status = Column(String(32), default="recorded", nullable=False)
    notes = Column(Text, nullable=True)
    details_json = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    user = relationship("User", back_populates="buyer_interactions")
    trade_deal = relationship("TradeDeal", back_populates="buyer_interactions")
    global_buyer = relationship("GlobalBuyer")


class ParsedDocument(Base):
    __tablename__ = "parsed_documents"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    user_id = Column(String(36), ForeignKey("users.id"), nullable=True)
    doc_type = Column(String(100), nullable=False)
    parser_engine = Column(String(100), default="PyMuPDF + pdfplumber")
    pii_masked_count = Column(Integer, default=0)
    metrics_json = Column(JSON, nullable=True)
    raw_text_redacted = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now)

    user = relationship("User", back_populates="documents")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    test_name = Column(String(255), nullable=False)
    category = Column(String(100), default="sovereignty")
    status = Column(String(50), default="PASS")
    score = Column(Integer, default=20)
    details = Column(Text, nullable=True)
    timestamp = Column(DateTime(timezone=True), default=utc_now)


class SystemSetting(Base):
    __tablename__ = "system_settings"

    key = Column(String(100), primary_key=True)
    value = Column(String(255), nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_by_user_id = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)


class BuyerRFQ(Base):
    __tablename__ = "buyer_rfqs"
    __table_args__ = (Index("ix_buyer_rfqs_status_created", "status", "created_at"),)

    id = Column(String(36), primary_key=True, default=gen_uuid)
    buyer_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    product_title = Column(String(255), nullable=False)
    hs_code = Column(String(20), nullable=False)
    target_fob_usd = Column(Float, nullable=False)
    quantity_units = Column(Integer, nullable=False)
    destination_country = Column(String(100), nullable=False)
    target_co2_kg = Column(Float, default=1.80)
    delivery_deadline = Column(String(50), nullable=False)
    status = Column(String(32), default="open", nullable=False)
    requirements_json = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    buyer = relationship("User")


class DealAgreement(Base):
    """Immutable snapshot of terms recorded when a buyer selects a quotation.

    stage tracks self-reported milestones only. Nothing here claims a signed
    contract, payment, or shipment verified by a third party.
    """

    __tablename__ = "deal_agreements"
    __table_args__ = (Index("ix_deal_agreements_participants", "factory_owner_id", "buyer_id"),)

    id = Column(String(36), primary_key=True, default=gen_uuid)
    bid_id = Column(String(36), ForeignKey("buyer_interactions.id", ondelete="CASCADE"), unique=True, nullable=False)
    rfq_id = Column(String(36), ForeignKey("buyer_rfqs.id", ondelete="CASCADE"), nullable=False, index=True)
    factory_owner_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    buyer_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    # Frozen quotation terms copied at selection time.
    product_title = Column(String(255), nullable=False)
    hs_code = Column(String(20), nullable=False)
    quantity_units = Column(Integer, nullable=False)
    unit_price_usd = Column(Float, nullable=False)
    lead_time_days = Column(Integer, nullable=False)
    destination_country = Column(String(100), nullable=False)
    delivery_deadline = Column(String(50), nullable=False)
    # Draft commercial terms both parties may refine while stage allows.
    incoterm = Column(String(50), default="FOB Chattogram", nullable=False)
    payment_terms = Column(String(255), nullable=True)
    delivery_terms = Column(String(500), nullable=True)
    stage = Column(String(32), default="terms_draft", nullable=False, index=True)
    stage_history_json = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)

    bid = relationship("BuyerInteraction")
    rfq = relationship("BuyerRFQ")
    factory_owner = relationship("User", foreign_keys=[factory_owner_id])
    buyer = relationship("User", foreign_keys=[buyer_id])


class DocSection(Base):
    """A single documentation or pitch-deck section.

    group separates the YC-style deck ('deck') from the engineering docs
    ('tech'). status 'draft' hides the section from the public payload.
    """

    __tablename__ = "doc_sections"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    key = Column(String(80), unique=True, nullable=False, index=True)
    group = Column(String(16), nullable=False, default="tech")
    title_bn = Column(String(255), nullable=False)
    title_en = Column(String(255), nullable=False)
    body_md = Column(Text, nullable=False, default="")
    sort_order = Column(Integer, nullable=False, default=0)
    status = Column(String(16), nullable=False, default="published")
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)


class DocSetting(Base):
    """Singleton row controlling /docs public visibility and schedule."""

    __tablename__ = "doc_settings"

    id = Column(Integer, primary_key=True, default=1)
    enabled = Column(Boolean, nullable=False, default=True)
    publish_at = Column(DateTime(timezone=True), nullable=True)
    unpublish_at = Column(DateTime(timezone=True), nullable=True)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)
    updated_by_user_id = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)


class DocMember(Base):
    """Team member shown in the docs pitch deck team section."""

    __tablename__ = "doc_members"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    name = Column(String(255), nullable=False)
    name_bn = Column(String(255), nullable=True)
    role_en = Column(String(255), nullable=False)
    role_bn = Column(String(255), nullable=True)
    email = Column(String(255), nullable=True)
    photo_url = Column(String(500), nullable=True)
    sort_order = Column(Integer, nullable=False, default=0)
    active = Column(Boolean, nullable=False, default=True)


class ExternalFeedCache(Base):
    """TTL cache for free external feeds (GDELT, World Bank, Overpass)."""

    __tablename__ = "external_feed_cache"

    key = Column(String(200), primary_key=True)
    source = Column(String(100), nullable=False)
    payload_json = Column(Text, nullable=False)
    fetched_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)


class TradeSignalSnapshot(Base):
    """Persisted snapshot of trade-news disruption signals (GDELT or fallback)."""

    __tablename__ = "trade_signal_snapshots"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    topic = Column(String(64), nullable=False, index=True)
    region = Column(String(64), nullable=False, default="global")
    source = Column(String(64), nullable=False, default="gdelt_live")
    evidence_status = Column(String(64), nullable=False, default="gdelt_articles_scored_locally")
    severity_score = Column(Float, default=0.0)
    risk_delta = Column(Float, default=0.0)
    articles_count = Column(Integer, default=0)
    signals_json = Column(JSON, nullable=False)
    fetched_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)


class VisionInspection(Base):
    """Classical-CV inspection record. Stores image statistics only, never raw
    images or PII."""

    __tablename__ = "vision_inspections"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    sector = Column(String(32), nullable=False, index=True)
    product_name = Column(String(300), nullable=False)
    batch_size_units = Column(Integer, nullable=False, default=0)
    defect_probability = Column(Float, nullable=True)
    confidence = Column(Float, nullable=True)
    method = Column(String(64), nullable=False, default="classical_cv_heuristic")
    evidence_status = Column(String(64), nullable=False, default="image_statistics_only")
    metrics_json = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)


class DocVersion(Base):
    """Version snapshot of a docs section, saved on each admin edit."""

    __tablename__ = "doc_versions"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    section_key = Column(String(80), ForeignKey("doc_sections.key", ondelete="CASCADE"), nullable=False, index=True)
    title_bn = Column(String(255), nullable=False)
    title_en = Column(String(255), nullable=False)
    body_md = Column(Text, nullable=False)
    status = Column(String(16), nullable=False, default="published")
    version_no = Column(Integer, nullable=False, default=1)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    created_by_user_id = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)


class FactoryCapacity(Base):
    __tablename__ = "factory_capacities"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    factory_owner_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    sector_id = Column(String(64), default="diversified_jute", nullable=False)
    monthly_capacity_units = Column(Integer, default=10000, nullable=False)
    allocated_units = Column(Integer, default=3000, nullable=False)
    available_units = Column(Integer, default=7000, nullable=False)
    production_line_count = Column(Integer, default=4, nullable=False)
    next_available_slot = Column(String(50), default="2026-11-15", nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)

    factory_owner = relationship("User")

