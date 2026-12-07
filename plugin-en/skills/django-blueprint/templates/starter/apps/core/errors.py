class DomainError(Exception):
    """A rule of the domain was broken. Services raise it; views and the API translate it."""

    code = "domain_error"
    status = 400


class Conflict(DomainError):
    code = "conflict"
    status = 409
