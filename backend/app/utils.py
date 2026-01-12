from bson import ObjectId

def oid_str(oid) -> str:
    return str(oid) if isinstance(oid, ObjectId) else str(oid)

def to_object_id(id_str: str) -> ObjectId:
    return ObjectId(id_str)
