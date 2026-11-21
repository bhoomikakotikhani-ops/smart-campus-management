
"""add student profile validation constraints

Revision ID: 95de7ef9404c
Revises: 19d30e358b34
"""

from typing import Sequence, Union

from alembic import op

revision: str = '95de7ef9404c'
down_revision: Union[str, Sequence[str], None] = '19d30e358b34'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_check_constraint(
        "ck_student_profiles_semester",
        "student_profiles",
        "semester BETWEEN 1 AND 12"
    )

    op.create_check_constraint(
        "ck_student_profiles_admission_year",
        "student_profiles",
        "admission_year >= 2000"
    )


def downgrade() -> None:
    op.drop_constraint(
        "ck_student_profiles_admission_year",
        "student_profiles",
        type_="check"
    )

    op.drop_constraint(
        "ck_student_profiles_semester",
        "student_profiles",
        type_="check"
    )
