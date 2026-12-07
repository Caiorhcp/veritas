class DomainError(Exception):
    """Uma regra do domínio foi violada. Services levantam; views e a API traduzem."""

    code = "domain_error"
    status = 400


class Conflict(DomainError):
    code = "conflict"
    status = 409
