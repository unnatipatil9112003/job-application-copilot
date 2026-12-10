import django_filters

from .models import Application


class ApplicationFilter(django_filters.FilterSet):
    """Supports filtering applications by status, source, and date ranges."""

    status = django_filters.ChoiceFilter(choices=Application.Status.choices)
    source = django_filters.ChoiceFilter(choices=Application.Source.choices)
    company = django_filters.CharFilter(field_name="company", lookup_expr="icontains")
    created_after = django_filters.DateFilter(field_name="created_at", lookup_expr="date__gte")
    created_before = django_filters.DateFilter(field_name="created_at", lookup_expr="date__lte")
    applied_after = django_filters.DateFilter(field_name="applied_date", lookup_expr="gte")
    applied_before = django_filters.DateFilter(field_name="applied_date", lookup_expr="lte")
    follow_up_before = django_filters.DateFilter(field_name="follow_up_date", lookup_expr="lte")

    class Meta:
        model = Application
        fields = (
            "status",
            "source",
            "company",
            "created_after",
            "created_before",
            "applied_after",
            "applied_before",
            "follow_up_before",
        )
